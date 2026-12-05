import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // 앱인토스 콘솔에 등록한 앱 이름과 똑같아야 한다. 콘솔 등록 후 바꿀 것
  appName: 'wareureu-city',
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, withTitle: false, transparentBackground: true, theme: 'light' },
  webView: { bounces: false, pullToRefreshEnabled: false, overScrollMode: 'never', allowsBackForwardNavigationGestures: false, mediaPlaybackRequiresUserAction: false },
  webBundleDir: 'dist',
});
