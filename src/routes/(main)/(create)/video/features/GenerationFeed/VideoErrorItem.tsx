'use client';

import { AgentRuntimeErrorType } from '@lobechat/model-runtime';
import { Block, Center, Icon, Text } from '@lobehub/ui';
import { cssVar } from 'antd-style';
import { VideoOffIcon } from 'lucide-react';
import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { ActionButtons } from '@/routes/(main)/(create)/image/features/GenerationFeed/GenerationItem/ActionButtons';
import { styles } from '@/routes/(main)/(create)/image/features/GenerationFeed/GenerationItem/styles';
import type { Generation } from '@/types/generation';

interface VideoErrorItemProps {
  aspectRatio?: string;
  generation: Generation;
  onCopyError: () => void;
  onDelete: () => void;
}

const VideoErrorItem = memo<VideoErrorItemProps>(
  ({ generation, aspectRatio, onDelete, onCopyError }) => {
    const { t } = useTranslation('video');
    const { t: tError } = useTranslation('error');

    const errorMessage = useMemo(() => {
      if (!generation.task.error) return '';

      const error = generation.task.error;
      const errorBody = typeof error.body === 'string' ? error.body : error.body?.detail;

      if (errorBody) {
        const knownErrorTypes = Object.values(AgentRuntimeErrorType);
        const errorType = knownErrorTypes.find((type) => errorBody === type);

        if (errorType) {
          const translationKey = `response.${errorType}`;
          const translated = tError(translationKey as any);

          if (translated === translationKey || (translated as string).startsWith('response.')) {
            const directTranslated = tError(errorType as any);
            if (directTranslated !== errorType) {
              return directTranslated as string;
            }
            return errorBody;
          }

          return translated as string;
        }

        // --- Localize upstream error messages ---
        const lowerBody = errorBody.toLowerCase();
        if (lowerBody.includes('balance') || lowerBody.includes('credit')) {
          return tError('response.InsufficientBudgetForModel');
        }
        if (lowerBody.includes('overload') || lowerBody.includes('too many requests')) {
          return tError('response.QuotaLimitReached');
        }
        if (lowerBody.includes('api key') || lowerBody.includes('authentication')) {
          return tError('response.InvalidProviderAPIKey', { provider: 'Provider' });
        }
        if (lowerBody.includes('model not found')) {
          return tError('response.ModelNotFound');
        }
      }

      return errorBody || error.name || 'Unknown error';
    }, [generation.task.error, tError]);

    return (
      <Block
        align={'center'}
        className={styles.placeholderContainer}
        justify={'center'}
        padding={16}
        variant={'filled'}
        style={{
          aspectRatio: aspectRatio?.includes(':') ? aspectRatio.replace(':', '/') : '16/9',
          cursor: 'pointer',
          maxHeight: '50vh',
          width: '100%',
        }}
        onClick={onCopyError}
      >
        <Center gap={8}>
          <Icon color={cssVar.colorTextDescription} icon={VideoOffIcon} size={24} />
          <Text strong type={'secondary'}>
            {t('generation.status.failed')}
          </Text>
          {generation.task.error && (
            <Text
              code
              ellipsis={{ rows: 2 }}
              fontSize={10}
              title={t('generation.actions.copyError')}
              type={'secondary'}
              style={{
                wordBreak: 'break-all',
              }}
            >
              {errorMessage}
            </Text>
          )}
        </Center>
        <ActionButtons onDelete={onDelete} />
      </Block>
    );
  },
);

VideoErrorItem.displayName = 'VideoErrorItem';

export default VideoErrorItem;
