<template>
    <div class="max-h-60 overflow-y-auto">
        <div v-if="text.state === undefined" class="flex items-center gap-2">
            <UIcon :name="AppDesign.Icons.Loading" class="animate-spin" />
            <span>Loading...</span>
        </div>
        <MTextArea v-else>{{ text.state }}</MTextArea>
    </div>
</template>

<script setup lang="ts">
import * as Shared from "mod_companion_shared";
import { useAsyncState } from "@vueuse/core";
import { AppDesign } from "~/design/AppDesign.js";

const props = defineProps<{ asset: Shared.Asset.Asset }>();

const text = useAsyncState(async () => {
    const defPathString = props.asset.defFilePath;
    if (!defPathString) return undefined;
    const defPath = Shared.Paths.createPath(defPathString, Shared.Paths.PathBases.Root);
    return window.electronAPI.file.readString(defPath);
}, undefined);
</script>

<style scoped></style>
