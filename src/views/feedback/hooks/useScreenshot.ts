import { useState } from "react";
import { toJpeg } from 'html-to-image';
import { Options } from 'html-to-image/src/types';
// helpers
import { wait }from 'helpers/GlobalHelper';
// fallbacks
import person from '../../../assets/images/avatars/default-person.png';
import alteavertical from '../../../assets/images/brand/alteavertical.png';
import { useSelector } from "react-redux";
import { getUserClaimValueOrDefault } from "helpers/UserHelper";
import { userSelector } from "selectors/rootSelectors";

export type ScreenshotType = string | null;

interface UseScreenshotInterface {
  screenshot: ScreenshotType;
  makeScreenshot: () => Promise<void>;
  clearScreenshot: () => void;
  screenshotIsLoading: boolean
}

const htmlToImageOptions:Options = {
  quality: 1,
  imagePlaceholder: alteavertical
}

export const useScreenshot = (selector: string = '#root'):UseScreenshotInterface => {

    const [screenshot, setScreenshot] = useState<ScreenshotType>(null);
    const [screenshotIsLoading, setScreenshotIsLoading] = useState<boolean>(false)
    const user = useSelector(userSelector)    

    const makeScreenshot = async():Promise<void> => {
      const showScreenshot = !getUserClaimValueOrDefault<boolean>(user.claims, "disable_automatic_feedback_screen_capture")
      if (!showScreenshot) {
        return;
      }
      setScreenshotIsLoading(true);
      const captureElement = document.querySelector(selector) as HTMLElement;

      try {
        // change secure images src to fallbacks and not load them when capturing
        let imagesToChange: [Element, string][] = [];
        const imgElements = document.getElementsByTagName('img');
        const regex = /\/(Person|account)\//; // all needed entities to request images
        for (let i = 0; i < imgElements.length; i++) {
          if (regex.test(imgElements[i].src)) {
            imagesToChange.push([imgElements[i], imgElements[i].src]);
            imgElements[i].setAttribute('src', person);
          }
        }

        // screenshot capturing blocks the DOM update
        // need the wait to update the DOM before screenshot capturing
        await wait(100);
        const dataUrl = await toJpeg(captureElement, htmlToImageOptions);
        setScreenshot(dataUrl);

        // back images src
        for (let [element, src] of imagesToChange) {
          element.setAttribute('src', src);
        }
      } catch (error) {
        console.error('Error when making screenshot', error);
      } finally {
        setScreenshotIsLoading(false);
      }
    }

  const clearScreenshot = ():void => {
      setScreenshot(null);
    }

    return { screenshot, makeScreenshot, clearScreenshot, screenshotIsLoading }
}