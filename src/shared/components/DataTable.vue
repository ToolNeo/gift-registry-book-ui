<script setup lang="ts" generic="T extends { id: string }">
import { Grid, Table as ATable } from 'ant-design-vue'
import { computed, type PropType } from 'vue'
import type { TableColumnsType, TablePaginationConfig } from 'ant-design-vue'
const props = defineProps({
  rows: { type: Array as PropType<T[]>, required: true },
  columns: { type: Array as PropType<TableColumnsType<T>>, required: true },
  pagination: {
    type: [Object, Boolean] as PropType<TablePaginationConfig | false>,
    default: false,
  },
  loading: { type: Boolean, default: false },
})
const screens = Grid.useBreakpoint()
// Fixed actions should not occupy most of a compact viewport; all columns remain scrollable.
const visibleColumns = computed(() =>
  props.columns.map((column) =>
    screens.value.md === false && column.fixed ? { ...column, fixed: undefined } : column,
  ),
)
const emit = defineEmits<{ page: [page: number, pageSize: number] }>()
defineSlots<{
  cell(props: {
    record: T
    column: { key?: string | number; dataIndex: string }
    index: number
  }): unknown
}>()
function cellScope(scope: {
  record: unknown
  column: { key?: string | number; dataIndex?: unknown }
  index: number
}) {
  return {
    record: scope.record as T,
    column: { key: scope.column.key, dataIndex: String(scope.column.dataIndex || '') },
    index: scope.index,
  }
}
</script>
<template>
  <a-table
    class="pro-data-table"
    row-key="id"
    :data-source="rows"
    :columns="visibleColumns"
    :loading="loading"
    :pagination="pagination"
    :scroll="{ x: 'max-content' }"
    @change="(p) => emit('page', p.current || 1, p.pageSize || 20)"
    ><template #bodyCell="scope"><slot name="cell" v-bind="cellScope(scope)" /></template
  ></a-table>
</template>
<style scoped>
.pro-data-table {
  min-width: 0;
}
.pro-data-table :deep(.ant-table-thead > tr > th),
.pro-data-table :deep(.ant-table-tbody > tr > td) {
  min-width: 7rem;
  white-space: nowrap;
  word-break: normal;
  overflow-wrap: normal;
}
.pro-data-table :deep(.ant-table-selection-column),
.pro-data-table :deep(.ant-table-row-expand-icon-cell) {
  min-width: 0;
}
.pro-data-table :deep(.ant-table-thead > tr > th) {
  font-size: var(--text-small);
  font-weight: 600;
}
.pro-data-table :deep(.ant-pagination) {
  margin-block: var(--space-6) 0;
}
</style>
