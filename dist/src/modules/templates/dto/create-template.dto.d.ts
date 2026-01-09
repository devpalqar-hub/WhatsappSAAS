import { TemplateCategory } from '../../../common/enums';
export declare class CreateTemplateDto {
    name: string;
    category: TemplateCategory;
    language?: string;
    headerType?: string;
    headerContent?: string;
    bodyText: string;
    footerText?: string;
    variables?: any;
    hasButtons?: boolean;
    buttons?: any;
    mediaUrl?: string;
    mediaType?: string;
}
