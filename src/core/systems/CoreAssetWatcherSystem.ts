import { ConversionAgentSystem } from "./conversion/CoreConversionAgentSystem.js";
import { Logger } from "./CoreLogSystem.js";
import * as Shared from "mod_companion_shared";
import { AssetRepositorySystem } from "./asset/CoreAssetRepositorySystem.js";
import { getContentRelativePath } from "../helpers/CoreSourceFs.js";
import { WorkerSystem } from "./CoreWorkerSystem.js";
import worker_threads from "node:worker_threads";

// Ignore list for asset file updates.
// When an asset is converted, the source files are touched, causing a file change event to occur which must be ignored
// This maps root relative file paths to the amount of times their changes should be ignored
const ignoreMap: Map<string, number> = new Map();
let worker: worker_threads.Worker | undefined = undefined;

let notifyFunc: Shared.Asset.AssetUpdatedNotifyFunc | undefined = undefined;

export const AssetWatcherSystem = {
    initSystem(func?: Shared.Asset.AssetUpdatedNotifyFunc) {
        notifyFunc = func;
        return AssetWatcherSystem.startFileWatchers();
    },
    startFileWatchers(): boolean {
        worker = WorkerSystem.createWorker(
            Shared.Workers.WorkerFile.AssetWatcher,
            {},
            undefined,
            (payload: Shared.Workers.AssetWatcherPostMessage) =>
                payload.fileChanged ? _handleChanged(payload.fileChanged) : undefined,
        );

        return true;
    },
    ignore(filePath: string, ignoreCount = 1) {
        ignoreMap.set(filePath, ignoreCount);
    },
};

function _handleChanged(filePathRaw: string): void {
    const filePath = Shared.SourceFs.forwardSlashed(filePathRaw);

    // is this asset on the ignore list?
    const ignoreCount = ignoreMap.get(filePath);
    if (ignoreCount !== undefined && ignoreCount > 0) {
        ignoreMap.set(filePath, ignoreCount - 1);
        return;
    }

    const relativePath = getContentRelativePath(filePath);
    const asset = AssetRepositorySystem.getAssetFromFile(relativePath);
    if (!asset) return;

    Logger.info(Shared.Log.Channel.Assets, "Asset files changed", asset.def.displayName, filePath);
    notifyFunc?.({ assets: [asset] });
    ConversionAgentSystem.enqueue(asset.def.id);
}
