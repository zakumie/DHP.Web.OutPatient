import { readWithTimeout } from "helpers/GlobalHelper";
import { StreamToken, StreamTokenType } from "services/ChatbotService";
import CommonFetchApi from "services/CommonFetchApi";
import endpoints from "services/endpoints.json";

// #region Test Data
const LoremIpsum = "Aliquyam invidunt accusam dolor et takimata iusto amet et tation diam gubergren dolor eleifend justo et est est minim invidunt vero vero diam sea facilisis eirmod dolor ut ipsum ea dolor et sanctus lobortis et lorem augue voluptua consetetur accumsan stet stet accusam nonumy ea placerat et et ut at dolor sed elitr ut sadipscing magna elitr duis esse amet vero invidunt rebum voluptua quis est lorem veniam vero justo invidunt sed nibh elitr et kasd labore vulputate diam eirmod et justo erat erat dolor sanctus sea et clita est takimata invidunt quis et ex sed eirmod magna amet consetetur labore laoreet elitr lorem est eos dolore sit sit dolore et eos ut dolor et est et cum erat et dolor et amet et erat sit dolores delenit feugait amet vel takimata sadipscing dolore amet wisi dolore sadipscing invidunt vero amet takimata hendrerit stet est duo amet rebum sadipscing sit et facilisis ipsum et consequat eirmod eos accusam at magna sanctus et no sit vel elitr dolor invidunt eum justo nulla illum rebum eirmod sit vulputate in ipsum ea consetetur amet dolor accusam dolor iriure et est lorem lobortis clita duis sea dolores vel duo diam eu et erat augue ut sed esse lorem justo diam esse autem voluptua iusto ipsum aliquip takimata option takimata esse stet clita no sit eirmod voluptua feugiat duis diam justo magna exerci et dolores no consequat exerci dolores esse commodo eirmod praesent sed aliquip dolores at at autem zzril sed dolor vel rebum sit et tempor dolores diam tation no et consectetuer diam amet te eos sit sea delenit sed dolor eos diam lorem dolore sit duo voluptua ipsum nulla vel et ut ut duo quis et justo dolor et dolores erat suscipit eum adipiscing ipsum facer vero sanctus in amet liber ut duo nibh erat vero nam justo ipsum dolor sed takimata sit consequat et commodo elitr enim dolore sea sadipscing nonumy sed minim amet dolore dolor sanctus nibh et at dignissim gubergren vel sadipscing lorem dolores et nonumy est voluptua lorem erat volutpat voluptua ut at elitr praesent ut commodo no et ut dolor et sea et amet zzril in eleifend sea diam dolore hendrerit dolor kasd nulla ut illum sit sed diam feugiat sadipscing accusam accumsan ipsum amet ex quis justo gubergren voluptua amet gubergren feugait et diam sed minim eu placerat et amet te facer no ullamcorper nibh nobis dolor enim ea augue lorem amet iusto quod sed justo veniam erat kasd aliquyam sanctus vel dolor sit at sanctus sed diam sadipscing justo accusam eirmod diam accusam consequat amet wisi labore justo ipsum elitr vulputate quis rebum amet sit tempor sea praesent accusam sit kasd facilisis ipsum dolore stet nonumy eum diam et eos liber velit lorem sed kasd odio ut elitr sed erat illum zzril no iusto ut tempor eirmod autem kasd justo ipsum rebum accusam justo erat diam sadipscing eirmod sit gubergren vel accusam adipiscing augue erat dolores kasd lorem sea et molestie ut velit ea assum aliquyam consequat diam sit diam sit clita nulla wisi dignissim dolor dolores aliquyam stet labore dolor sit diam duo dolor sed ea dolor ut lorem at ea eirmod laoreet sed voluptua eum erat lorem lorem in duis sadipscing at at consequat te dolores sed aliquyam amet ea euismod vero rebum diam et iusto et dolor dolore et eum placerat sit invidunt dolore lorem ut ipsum ipsum magna aliquyam rebum kasd illum ipsum ipsum sea vulputate ea ipsum justo est dolor kasd erat diam dolor takimata aliquyam accusam aliquyam ipsum dolores duo sit aliquam at in invidunt sanctus magna rebum dolore duo labore aliquyam stet nostrud eirmod sed rebum erat magna et tempor takimata ipsum laoreet eirmod dolor euismod erat dolores diam voluptua diam sit sadipscing sit dolor invidunt et invidunt ullamcorper duo nonumy lobortis vel gubergren takimata dolore vel aliquip ipsum facilisi gubergren et illum illum tempor ad dolores sadipscing consectetuer lorem sit ea sanctus sadipscing sanctus et assum sed justo aliquam dolore nostrud at ipsum amet ut duo amet facilisis dolores sanctus mazim ea lorem labore sanctus stet clita sed qui sanctus iriure sit consetetur dolores vero soluta eros nisl vero aliquyam in amet ipsum consetetur autem delenit lobortis dolore no option duo et labore iriure sed amet ut in lorem dignissim eros et ea feugiat nonumy sed sit ipsum euismod eleifend nostrud sit aliquip iusto amet takimata dolores kasd consequat sadipscing ut aliquyam ipsum et nonumy et consequat dolor eos et dolore lorem cum eirmod odio consequat ex praesent lorem ut duo takimata et eros sed accusam et et sadipscing magna et feugait sed facilisi erat clita et lorem elitr eirmod autem consetetur sea et wisi ullamcorper sea ipsum sit dolor et duo laoreet magna no ipsum diam in erat blandit elitr est vero stet ut at feugait clita voluptua vero stet invidunt vulputate accusam kasd eos lorem vero sea amet consetetur invidunt nonumy sit erat eu labore gubergren gubergren feugait nam sit clita vero takimata sed ut tempor at clita et lorem eirmod diam consequat diam euismod tempor accusam vel lorem lorem adipiscing nihil vero sanctus voluptua diam sadipscing consetetur takimata sit augue aliquip tempor nulla et commodo ea accusam sanctus clita adipiscing zzril molestie ad lorem justo illum sanctus lorem lorem et ad eos sea justo iusto duo sit ea dolor consetetur magna lorem amet invidunt liber eos dolor eos diam possim sit erat sed delenit et rebum nonumy sea sanctus labore invidunt nonumy sea clita dolor sed amet diam erat sit rebum est blandit duo aliquip tation labore tincidunt minim amet at et sed no odio vulputate magna nulla ipsum hendrerit est sadipscing no hendrerit sea elitr sit nonumy nonumy nulla sed voluptua sed feugait euismod sit autem eos amet et magna consequat enim kasd velit ipsum amet eirmod feugait feugiat sit consequat eos odio dolor accusam eum ipsum gubergren vero erat erat lorem ut amet cum est justo ipsum in elitr nibh dolore imperdiet dolore invidunt consequat dolore lorem nonumy minim consectetuer quis dolore erat sea dolor et magna lobortis amet dolore augue sit duis invidunt ipsum eu sed tempor sed sadipscing magna labore esse molestie nonumy sit gubergren gubergren placerat et ipsum vulputate dolor magna amet sadipscing molestie nonumy aliquip stet accusam autem laoreet iriure stet magna sit gubergren assum justo dolor stet facer et ut amet consetetur tincidunt et dolore kasd et stet adipiscing et et est magna dolor tincidunt nulla possim tempor ut est kasd sadipscing ipsum dolore vero sit enim sed ut adipiscing vel sit dolor clita aliquyam ipsum consetetur dolores diam zzril et ut diam clita sed gubergren justo takimata rebum consetetur erat consetetur dignissim ipsum invidunt amet invidunt lorem ipsum stet dolore erat sea lorem et et stet dolor eum diam autem odio in eirmod labore illum ipsum in sed ipsum facilisis elitr sed erat labore sed rebum nonumy dolore molestie vero diam et vel dolore at amet invidunt facilisis justo sit esse minim tempor nibh te esse ex duo esse amet adipiscing aliquyam duo invidunt sed ut erat lorem at nonummy ullamcorper sed consetetur ipsum feugait aliquip nonumy voluptua dolore tempor amet rebum delenit dolor sed aliquyam facer volutpat tincidunt sanctus stet ipsum eirmod lorem veniam illum volutpat imperdiet in nisl dolores dolore ipsum te sanctus dolor justo ut accusam sadipscing sanctus consetetur sanctus amet labore volutpat et dolores amet amet erat dolore lorem duo quis et lorem diam ullamcorper diam magna eu wisi est et duo gubergren est dolor et sed accusam dolor erat amet ex ipsum invidunt et consetetur gubergren aliquip commodo ea nonummy hendrerit aliquip invidunt sit ut vulputate nonumy gubergren magna amet sea augue sit dolore duis takimata dignissim justo congue ea elitr eirmod duo duo kasd et dolores et minim magna clita et amet sit lorem et at no nibh et labore kasd et invidunt kasd est sit diam accusam liber justo adipiscing lorem duis ea takimata et dolores invidunt rebum esse voluptua stet molestie labore sadipscing vel ut sit dolore et eum takimata eirmod option magna dolores dolore in est voluptua congue amet gubergren nibh autem clita justo sed sadipscing nobis takimata et amet invidunt at ut enim volutpat justo et elitr invidunt labore eos tation no lorem amet eirmod nonumy duo diam dolore lorem at diam lorem takimata esse erat erat sit sea lorem et vero sea sit at rebum erat elit iusto clita dolores exerci kasd invidunt ea tempor vel justo nonumy ipsum labore aliquyam vero sit clita lorem dolor et dolor iusto rebum amet facilisis vero magna invidunt nobis dolor in vero in nisl in et stet adipiscing amet dolores elitr amet amet consetetur eos eirmod ea amet sit adipiscing diam voluptua consequat sea eu sit elit accusam ipsum molestie sanctus quis nisl duo et et stet at gubergren lorem voluptua amet et erat wisi aliquyam eos lorem eos diam no lobortis invidunt accusam sea dolor est sed at in est ea dolore minim clita sit et et justo takimata voluptua tempor ut nulla suscipit vero mazim et at invidunt sed rebum ipsum no augue aliquam diam consequat kasd iriure iriure ea dolor et lorem doming commodo accusam dolor voluptua stet takimata sit et delenit et aliquam diam amet sit feugait diam facilisi nisl ullamcorper sed ex tincidunt ipsum elitr duo illum sanctus dolor sit clita dolores stet feugiat gubergren takimata tempor et dolor vero accusam rebum et erat mazim lorem nonumy lorem vel autem ipsum nibh dolore erat sea amet diam elitr feugait eirmod rebum sit euismod assum sit iusto ullamcorper ullamcorper et diam dolor quis odio gubergren lorem vel et sit vero elitr facilisis labore nibh clita ea lobortis ut luptatum lobortis ea magna consetetur consequat consequat kasd justo molestie nostrud laoreet justo minim commodo amet dolores et liber et duis facilisis eu gubergren aliquyam duo et suscipit eu sanctus quis vero labore tempor sanctus dolor accumsan sit eum rebum vero et ut at vulputate in est lorem amet tation duis liber vero elit consequat ut sed est sit diam feugiat vero duis stet no labore iriure dolore iusto duis odio lorem quis mazim consectetuer duis placerat cum est quis feugiat dolor sadipscing accusam duis no vel erat qui ut eos ex sit ut amet vel facer et et ipsum sit erat vero ipsum invidunt vero sed ut sit at praesent in amet nulla magna sit amet euismod invidunt sit tincidunt eos lorem diam aliquam dolores nonummy consetetur elitr sit et et ipsum invidunt enim no takimata velit invidunt ipsum dolores augue duo doming rebum ea qui aliquam esse lorem et clita ut et sed eos ut tempor et duo magna ipsum elitr sit ipsum kasd sanctus ea amet voluptua nonumy gubergren hendrerit et labore diam accumsan odio gubergren tation et est diam accusam duo no sit invidunt sea iriure lorem possim tincidunt duo ullamcorper justo et et mazim volutpat sadipscing esse vero dolores dolore voluptua nonumy in magna dolor et sit diam eros qui gubergren takimata accusam et consetetur eu justo takimata dignissim sit praesent est euismod no zzril takimata at aliquyam elitr ea facilisis sit takimata accumsan iriure lorem sit sanctus takimata voluptua nisl dolore dolor dolore dolor amet elit ut augue sit vero consectetuer sea wisi eu dolor delenit diam amet consetetur voluptua accusam ut clita at ea sit wisi stet nonumy volutpat rebum sit id dolores takimata takimata sadipscing stet hendrerit elitr sanctus amet elitr accumsan dolor nonumy kasd sed dolor sed ipsum velit stet amet feugiat nibh lobortis ut magna amet justo rebum vero ea te illum illum lorem eros nostrud liber veniam kasd volutpat accusam possim sadipscing sit sed gubergren suscipit tincidunt nonummy elit ut at nonumy dolor consequat commodo ipsum duo magna consetetur diam elitr nibh diam lorem illum takimata sed et et ex accusam diam gubergren erat elitr dolore et magna accusam odio nostrud est at aliquyam esse sadipscing invidunt sit sed vero amet elit nobis adipiscing erat rebum et possim clita ipsum dolore sed kasd aliquyam ipsum ipsum duis feugiat nibh ea tempor nisl kasd in autem dignissim";
// #endregion

const LoremIpsumTokens = LoremIpsum.split(" ");
const TEST_MODE = false;
const TEST_TOKEN_DELAY_MS = 1000;

const STREAM_DECODER = new TextDecoder("utf-8");

export interface AariStreamerContext {
  patientId: string;
  prompt: string;
  promptId: string;
  pendingExchangeId: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function* aariStreamer(
  { prompt, patientId, promptId, pendingExchangeId }: AariStreamerContext,
  abortSignal: AbortSignal
): AsyncGenerator<StreamToken, void, unknown> {
    if(TEST_MODE) {
        for(var i = 0; i <  LoremIpsumTokens.length; i++) {
            if(abortSignal.aborted) {
                console.log("Stream aborted");                
                break;
            }
            const token: StreamToken = {
                type: 'test',
                token: `${LoremIpsumTokens[i]}${LoremIpsumTokens.length - i} `,
                sequence: i,
                chat_exchange_id: pendingExchangeId,
            };
    
            yield token;
            await delay(TEST_TOKEN_DELAY_MS);
        }
    
        const completeToken: StreamToken = {
            type: StreamTokenType.STREAM_COMPLETE,
            token: null,
            sequence: 1000,
            chat_exchange_id: pendingExchangeId,
        };
        yield completeToken;
        return;
    } else {
  let response: Response;
  try {
    response = await new CommonFetchApi().post(endpoints.POST_AARI_CHAT_MESSAGE_STREAM, {
        prompt,
        patientId,
        encounterId: null,
        promptId,
        exchangeId: pendingExchangeId
    }, {
        Accept: "text/event-stream",
        "Content-Type": "application/json",
    }, abortSignal);
  } catch (err) {
      console.error("Stream error:", err);
      return;
  }

  if (!response.body) {
      console.error("No response body for stream");
      return;
  }

  const reader = response!.body!.getReader();
  let buffer = "";

  let readerDone = false;

  try {
      while (!readerDone) {
          const { value, done } = await readWithTimeout(reader, abortSignal);
          readerDone = done;
          if (readerDone) break;
          buffer += STREAM_DECODER.decode(value, { stream: true });

          // Handle multiple messages in one chunk
          let parts = buffer.split("\n\n");
          buffer = parts.pop() ?? "";

          for (const part of parts) {
              if (part) {
                  const json = part.replace("data: ", "");
                  try {
                      const tokenObj: StreamToken = JSON.parse(json);
                      yield tokenObj;
                  } catch (e) {
                      console.warn("Invalid JSON:", json);
                  }
              }
          }
      }
  } catch (err) {
      console.error("Stream error:", err);
      return;
  } finally {
      reader.cancel().catch(() => {});
      reader.releaseLock();
  }
}
}