"use client";

import { useSyncExternalStore } from "react";

const changeEvent = "bem-estar:storage";

export function readDemoStorage(key: string) {
    try {
        return window.localStorage.getItem(key) ?? "";
    } catch {
        return "";
    }
}

export function writeDemoStorage(key: string, value: string) {
    window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event(changeEvent));
}

function subscribe(listener: () => void) {
    window.addEventListener("storage", listener);
    window.addEventListener(changeEvent, listener);
    return () => {
        window.removeEventListener("storage", listener);
        window.removeEventListener(changeEvent, listener);
    };
}

export function useDemoStorage(key: string) {
    return useSyncExternalStore(subscribe, () => readDemoStorage(key), () => "");
}
