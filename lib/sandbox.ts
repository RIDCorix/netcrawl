'use client';

import { Worker, GameNode, GameEdge, ResourceMap } from './gameTypes';
import { astar } from './pathfinding';

export interface SandboxContext {
  worker: Worker;
  nodes: GameNode[];
  edges: GameEdge[];
  resources: ResourceMap;
  onMove: (workerId: string, nodeId: string) => void;
  onHarvest: (workerId: string) => void;
  onDeposit: (workerId: string) => void;
  onLog: (workerId: string, msg: string) => void;
  onRepair: (workerId: string, nodeId: string) => void;
}

export async function runWorkerScript(
  script: string,
  context: SandboxContext
): Promise<{ logs: string[]; error?: string }> {
  const logs: string[] = [];

  try {
    // Dynamic import to avoid SSR issues
    const qjs = await import('quickjs-emscripten');
    const QuickJS = await qjs.newQuickJSWASMModule();
    const vm = QuickJS.newContext();

    // Build the worker API object
    const workerApi = vm.newObject();

    // this.log
    const logFn = vm.newFunction('log', (msgHandle) => {
      const msg = vm.dump(msgHandle) as string;
      logs.push(msg);
      context.onLog(context.worker.id, msg);
    });
    vm.setProp(workerApi, 'log', logFn);
    logFn.dispose();

    // this.getResources
    const getResourcesFn = vm.newFunction('getResources', () => {
      const obj = vm.newObject();
      vm.setProp(obj, 'energy', vm.newNumber(context.resources.energy));
      vm.setProp(obj, 'ore', vm.newNumber(context.resources.ore));
      vm.setProp(obj, 'data', vm.newNumber(context.resources.data));
      return obj;
    });
    vm.setProp(workerApi, 'getResources', getResourcesFn);
    getResourcesFn.dispose();

    // this.scan
    const scanFn = vm.newFunction('scan', () => {
      const arr = vm.newArray();
      context.nodes.forEach((node, i) => {
        const nodeObj = vm.newObject();
        vm.setProp(nodeObj, 'id', vm.newString(node.id));
        vm.setProp(nodeObj, 'type', vm.newString(node.type));
        const rateVal = 'rate' in node.data
          ? vm.newNumber((node.data as { rate?: number }).rate ?? 0)
          : vm.newNumber(0);
        vm.setProp(nodeObj, 'resources', rateVal);
        rateVal.dispose();
        vm.setProp(arr, i, nodeObj);
        nodeObj.dispose();
      });
      return arr;
    });
    vm.setProp(workerApi, 'scan', scanFn);
    scanFn.dispose();

    // this.findPath
    const findPathFn = vm.newFunction('findPath', (fromHandle, toHandle) => {
      const from = vm.dump(fromHandle) as string;
      const to = vm.dump(toHandle) as string;
      const path = astar(from, to, context.nodes, context.edges);
      const arr = vm.newArray();
      path.forEach((id, i) => {
        const s = vm.newString(id);
        vm.setProp(arr, i, s);
        s.dispose();
      });
      return arr;
    });
    vm.setProp(workerApi, 'findPath', findPathFn);
    findPathFn.dispose();

    // this.move
    const moveFn = vm.newFunction('move', (nodeIdHandle) => {
      const nodeId = vm.dump(nodeIdHandle) as string;
      context.onMove(context.worker.id, nodeId);
      return vm.undefined;
    });
    vm.setProp(workerApi, 'move', moveFn);
    moveFn.dispose();

    // this.harvest
    const harvestFn = vm.newFunction('harvest', () => {
      context.onHarvest(context.worker.id);
      return vm.undefined;
    });
    vm.setProp(workerApi, 'harvest', harvestFn);
    harvestFn.dispose();

    // this.deposit
    const depositFn = vm.newFunction('deposit', () => {
      context.onDeposit(context.worker.id);
      return vm.undefined;
    });
    vm.setProp(workerApi, 'deposit', depositFn);
    depositFn.dispose();

    // this.repair
    const repairFn = vm.newFunction('repair', (nodeIdHandle) => {
      const nodeId = vm.dump(nodeIdHandle) as string;
      context.onRepair(context.worker.id, nodeId);
      return vm.undefined;
    });
    vm.setProp(workerApi, 'repair', repairFn);
    repairFn.dispose();

    vm.setProp(vm.global, '__worker', workerApi);
    workerApi.dispose();

    const wrappedScript = `
      (function() {
        ${script}
      })();
    `;

    const result = vm.evalCode(wrappedScript);
    if (result.error) {
      const errMsg = vm.dump(result.error) as { message?: string };
      result.error.dispose();
      vm.dispose();
      return { logs, error: errMsg?.message ?? 'Script error' };
    }
    result.value.dispose();
    vm.dispose();

    return { logs };
  } catch (err) {
    return {
      logs,
      error: err instanceof Error ? err.message : 'Unknown sandbox error',
    };
  }
}
