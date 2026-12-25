import type { ContentKitBlock } from '@gitbook/api';
import {
    createComponent,
    createIntegration,
    type RuntimeContext,
    type RuntimeEnvironment,
} from '@gitbook/runtime';

import { isRewuuFormUrl } from './validation.mjs';

type RewuuConfiguration = {
    form_url?: string;
};

type RewuuEnvironment = RuntimeEnvironment<RewuuConfiguration, RewuuConfiguration>;
type RewuuContext = RuntimeContext<RewuuEnvironment>;

type RewuuBlockProps = {
    label?: string;
    description?: string;
};

type RewuuBlockState = {
    label: string;
    description: string;
};

const DEFAULT_LABEL = 'Share your feedback';
const DEFAULT_DESCRIPTION = 'Tell us about your experience in your own words.';

function configuredFormUrl(environment: RewuuEnvironment): string | null {
    const configured =
        environment.siteInstallation?.configuration?.form_url ??
        environment.spaceInstallation?.configuration?.form_url ??
        environment.installation?.configuration?.form_url;

    return isRewuuFormUrl(configured) ? String(configured).trim() : null;
}

const feedbackBlock = createComponent<RewuuBlockProps, RewuuBlockState, void, RewuuContext>({
    componentId: 'rewuu-feedback-form',
    initialState: (props) => ({
        label: props.label?.trim() || DEFAULT_LABEL,
        description: props.description?.trim() || DEFAULT_DESCRIPTION,
    }),
    render: async (element, context): Promise<ContentKitBlock> => {
        const formUrl = configuredFormUrl(context.environment);

        if (!formUrl) {
            return {
                type: 'block',
                children: [
                    {
                        type: 'markdown',
                        content:
                            'This block needs a valid **Rewuu Feedback Form URL**. Open the integration configuration and paste a published form link that starts with `https://rewuu.com/f/`.',
                    },
                ],
            };
        }

        return {
            type: 'block',
            children: [
                {
                    type: 'card',
                    title: 'Rewuu Feedback Forms',
                    hint: 'AI customer feedback software',
                    children: [
                        {
                            type: 'markdown',
                            content: element.state.description,
                        },
                        {
                            type: 'hstack',
                            align: 'start',
                            children: [
                                {
                                    type: 'link',
                                    target: { url: formUrl },
                                    children: element.state.label,
                                },
                            ],
                        },
                    ],
                },
            ],
        };
    },
});

export default createIntegration<RewuuContext>({
    components: [feedbackBlock],
});
