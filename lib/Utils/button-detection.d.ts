import type { BinaryNode } from '../WABinary/index.js';

export type ButtonTypeName = string;

export interface ButtonTypeDetails {
    type: string | null;
    category: 'native_flow' | 'list' | 'buttons' | 'catalog' | 'order' | null;
    flowName: string | null;
    firstButtonName: string | null;
    names: string[];
    legacyNames: string[];
    flowNames: string[];
}

export interface NativeFlowButtonSpec {
    required: string[];
}

export interface NormalizedButton {
    name: string;
    buttonParamsJson: string;
}

export interface InteractiveValidationResult {
    valid: boolean;
    errors: string[];
    warnings: string[];
    buttons: NormalizedButton[];
}

export declare const NATIVE_FLOW_BUTTON_MAP: Readonly<Record<string, NativeFlowButtonSpec>>;
export declare const getButtonType: (message: any) => string | null;
export declare const getButtonTypeDetails: (message: any) => ButtonTypeDetails;
export declare const getButtonArgs: (input: any) => BinaryNode[];
export declare const buildInteractiveButtons: (rawButtons: unknown) => NormalizedButton[];
export declare const validateInteractiveButtons: (rawButtons: unknown) => InteractiveValidationResult;
export declare const convertToInteractiveMessage: (content: any) => any;
export declare const needsNativeFlowButtons: (buttons: unknown) => boolean;
