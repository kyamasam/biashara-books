const { AndroidConfig, withAndroidStyles, withGradleProperties } = require('expo/config-plugins');

/**
 * Keeps older Android devices (e.g. Sunmi V2 Pro on Android 7) from drawing the app
 * underneath the system navigation bar.
 *
 * - Turns off React Native's edge-to-edge build flag. On Android < 15 the OS then lays
 *   out the app (and <Modal> dialogs) above the nav bar. Android 15+ still runs
 *   edge-to-edge because RN re-enables it at runtime for targetSdk 35+, where the
 *   existing safe-area insets handle the nav bar.
 * - Gives the nav bar a solid background so its buttons stay visible on devices that
 *   can't render dark nav icons (API < 27). Edge-to-edge devices reset it to transparent.
 */
function withLegacyAndroidInsets(config) {
  config = withGradleProperties(config, (cfg) => {
    const props = cfg.modResults.filter(
      (item) => !(item.type === 'property' && item.key === 'edgeToEdgeEnabled'),
    );
    props.push({ type: 'property', key: 'edgeToEdgeEnabled', value: 'false' });
    cfg.modResults = props;
    return cfg;
  });

  config = withAndroidStyles(config, (cfg) => {
    cfg.modResults = AndroidConfig.Styles.assignStylesValue(cfg.modResults, {
      add: true,
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      name: 'android:navigationBarColor',
      value: '#000000',
    });
    return cfg;
  });

  return config;
}

module.exports = withLegacyAndroidInsets;
