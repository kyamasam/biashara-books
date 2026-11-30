package expo.modules.sunmiprinter

import android.os.Handler
import android.os.Looper
import com.sunmi.peripheral.printer.InnerPrinterCallback
import com.sunmi.peripheral.printer.InnerPrinterManager
import com.sunmi.peripheral.printer.InnerResultCallback
import com.sunmi.peripheral.printer.SunmiPrinterService
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val BIND_TIMEOUT_MS = 1500L
private const val DEFAULT_FONT_SIZE = 24f
private val BOLD_ON = byteArrayOf(0x1B, 0x45, 0x01)
private val BOLD_OFF = byteArrayOf(0x1B, 0x45, 0x00)

/**
 * Bridges the built-in thermal printer on Sunmi devices (V2, V2 Pro, P2, ...).
 * On non-Sunmi devices the printer service is missing, so `isAvailable` resolves false.
 */
class SunmiPrinterModule : Module() {
  private val mainHandler = Handler(Looper.getMainLooper())
  private var service: SunmiPrinterService? = null
  private var binding = false
  private val waiters = mutableListOf<(SunmiPrinterService?) -> Unit>()

  private val printerCallback = object : InnerPrinterCallback() {
    override fun onConnected(printerService: SunmiPrinterService) {
      service = printerService
      finishBinding(printerService)
    }

    override fun onDisconnected() {
      service = null
    }
  }

  override fun definition() = ModuleDefinition {
    Name("SunmiPrinter")

    AsyncFunction("isAvailable") { promise: Promise ->
      withService { printer -> promise.resolve(printer != null) }
    }

    AsyncFunction("printReceipt") { lines: List<Map<String, Any?>>, promise: Promise ->
      withService { printer ->
        if (printer == null) {
          promise.reject("ERR_NO_PRINTER", "No Sunmi printer found on this device", null)
          return@withService
        }
        try {
          print(printer, lines, promise)
        } catch (e: Exception) {
          promise.reject("ERR_PRINT", e.message ?: "Printing failed", e)
        }
      }
    }

    OnDestroy {
      val context = appContext.reactContext ?: return@OnDestroy
      if (service != null) {
        try {
          InnerPrinterManager.getInstance().unBindService(context, printerCallback)
        } catch (_: Exception) {
        }
      }
    }
  }

  private fun withService(block: (SunmiPrinterService?) -> Unit) {
    mainHandler.post {
      service?.let { return@post block(it) }

      waiters.add(block)
      if (binding) return@post

      val context = appContext.reactContext
      val bound = try {
        context != null && InnerPrinterManager.getInstance().bindService(context, printerCallback)
      } catch (_: Exception) {
        false
      }

      if (!bound) {
        finishBinding(null)
        return@post
      }

      binding = true
      mainHandler.postDelayed({ if (binding) finishBinding(null) }, BIND_TIMEOUT_MS)
    }
  }

  private fun finishBinding(printer: SunmiPrinterService?) {
    mainHandler.post {
      binding = false
      val pending = waiters.toList()
      waiters.clear()
      pending.forEach { it(printer) }
    }
  }

  private fun print(printer: SunmiPrinterService, lines: List<Map<String, Any?>>, promise: Promise) {
    stateError(printer.updatePrinterState())?.let {
      promise.reject("ERR_PRINTER_STATE", it, null)
      return
    }

    printer.enterPrinterBuffer(true)
    printer.printerInit(null)

    for (line in lines) {
      val align = when (line["align"] as? String) {
        "center" -> 1
        "right" -> 2
        else -> 0
      }
      val bold = line["bold"] as? Boolean ?: false
      val size = (line["size"] as? Number)?.toFloat() ?: DEFAULT_FONT_SIZE

      printer.setAlignment(align, null)
      printer.setFontSize(size, null)
      if (bold) printer.sendRAWData(BOLD_ON, null)

      when (line["type"] as? String) {
        "text" -> printer.printText("${line["text"] ?: ""}\n", null)
        "row" -> printer.printColumnsString(
          arrayOf(line["left"]?.toString() ?: "", line["right"]?.toString() ?: ""),
          intArrayOf(3, 2),
          intArrayOf(0, 2),
          null,
        )
        "feed" -> printer.lineWrap((line["lines"] as? Number)?.toInt() ?: 1, null)
      }

      if (bold) printer.sendRAWData(BOLD_OFF, null)
    }

    printer.lineWrap(3, null)
    printer.exitPrinterBufferWithCallback(true, object : InnerResultCallback() {
      private var settled = false

      override fun onRunResult(isSuccess: Boolean) {}

      override fun onReturnString(result: String?) {}

      override fun onRaiseException(code: Int, msg: String?) {
        if (settled) return
        settled = true
        promise.reject("ERR_PRINT", msg ?: "Printing failed ($code)", null)
      }

      override fun onPrintResult(code: Int, msg: String?) {
        if (settled) return
        settled = true
        if (code == 0) {
          promise.resolve(null)
        } else {
          promise.reject("ERR_PRINT", stateError(printer.updatePrinterState()) ?: msg ?: "Printing failed", null)
        }
      }
    })
  }

  private fun stateError(state: Int): String? = when (state) {
    1 -> null
    2 -> "Printer is updating, try again shortly"
    4 -> "Printer is out of paper"
    5 -> "Printer is overheated"
    6 -> "Printer cover is open"
    7 -> "Printer cutter error"
    505 -> "No printer detected"
    else -> "Printer is not ready (status $state)"
  }
}
