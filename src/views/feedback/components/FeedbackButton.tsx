import { Fragment, useState, useCallback, memo } from 'react';
import { t } from 'i18next';
import { CLoadingButton } from "@coreui/react-pro";
import FeedbackModal from '../modals/FeedbackModal';
import { useScreenshot } from '../hooks/useScreenshot';

export default memo(function FeedbackButton() {
  const { screenshot, makeScreenshot, clearScreenshot, screenshotIsLoading } = useScreenshot('#root');

  const [isFeedbackModalOpened, setFeedbackModalOpened] = useState<boolean>(false);

  const onFeedbackClick = useCallback(async() => {
    await makeScreenshot();
    setFeedbackModalOpened(true);
  },[makeScreenshot])

  const onCloseModal = useCallback(():void => {
    setFeedbackModalOpened(false);
    clearScreenshot()
  },[clearScreenshot])

  return (
    <Fragment>
      <CLoadingButton
        className="feedback-btn"
        color="primary"
        onClick={onFeedbackClick}
        loading={screenshotIsLoading}
        disabled={screenshotIsLoading}
      >
        {screenshotIsLoading ? "Capturing" : t('global.buttons.text.feedback')}
      </CLoadingButton>
      <FeedbackModal visible={isFeedbackModalOpened} onClose={onCloseModal} screenshot={screenshot} />
    </Fragment>
  )
})
