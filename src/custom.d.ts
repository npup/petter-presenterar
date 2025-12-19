export {}; // to make this file a module and enable `declare global`

type Debug = (...args: any[]) => void;
type GetDebug = (id: string) => Debug;
declare global {
    interface Window {
        logDebug: Debug;
        Logger: CustomLogger;
    }
    function getDebug(id: string): Debug;
    function logDebug(arg: any): void;
    function type(value: any): void;
    function asGlobal(props: Record<string, any>): void;
    const Logger: CustomLogger;
}
