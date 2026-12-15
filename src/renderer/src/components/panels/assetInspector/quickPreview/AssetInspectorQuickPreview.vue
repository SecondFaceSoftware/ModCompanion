<template>
    <UFormField label="Quick Preview">
        <AssetInspectorQuickPreviewDefText
            v-if="
                props.asset.def.type === Shared.Asset.Types.Material ||
                props.asset.def.type === Shared.Asset.Types.Model
            "
            :asset="asset"
        />
    </UFormField>
</template>

<script setup lang="ts">
import * as Shared from "mod_companion_shared";

const props = defineProps<{ asset: Shared.Asset.Asset }>();
</script>

<style scoped></style>
