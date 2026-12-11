import * as Shared from "mod_companion_shared";
import { useWorkerThreadData, useWorkerThreadResponse } from "../helpers/CoreWorkerHelper.js";
import chokidar, { FSWatcher } from "chokidar";

const data = useWorkerThreadData<typeof Shared.Workers.WorkerFile.AssetWatcher>();
const messages = useWorkerThreadResponse<typeof Shared.Workers.WorkerFile.AssetWatcher>();

let watcher: FSWatcher | undefined = undefined;

_startWatcher();

function _startWatcher() {
    const timeStart = Date.now();

    const pathsToWatch = [data.common.appConfig.textureSourcePath, data.common.appConfig.modelSourcePath];
    watcher = chokidar.watch(pathsToWatch, { ignoreInitial: true, awaitWriteFinish: true });

    watcher.on("add", _handleChanged); // do the same thing as if the file was changed
    watcher.on("change", _handleChanged);
    watcher.on("ready", () => {
        const timeEnd = Date.now();
        const durationMillis = timeEnd - timeStart;
        messages.log.info(Shared.Log.Channel.Assets, "Asset File Watchers", "ready in", durationMillis, "ms");
    });
}

function _handleChanged(filePathRaw: string): void {
    messages.post({ fileChanged: filePathRaw });
}
