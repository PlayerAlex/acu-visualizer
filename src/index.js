/**
 * 酒馆助手 (TavernHelper) 可视化前端入口
 * 生命周期绑定：就绪即挂载，pagehide / unload 自动完整卸载，零残留
 */

import { createVisualizerApp } from './app.js';
import { getJQ } from './host.js';
import { preloadDatabaseStylesFromCache } from './styles.js';

export function bootstrap() {
    // 0ms 同步预注入数据库气泡去白边覆写样式，早于 $(document).ready 与数据库首条启动弹窗
    preloadDatabaseStylesFromCache();

    const app = createVisualizerApp();

    const start = () => app.mount();
    const stop = () => app.dispose();

    const $ = getJQ();
    if ($) {
        $(start);
    } else if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', start, { once: true });
        } else {
            start();
        }
    } else {
        start();
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('pagehide', stop, { once: true });
        window.addEventListener('unload', stop, { once: true });
    }

    return app;
}

if (typeof window !== 'undefined') {
    bootstrap();
}
