/* eslint-disable no-restricted-globals */
const intelligentQueryWorkerFunction = () => {
    self.onmessage = async (event: MessageEvent) => {
        try {
            const url = event.data.url
            const response = await fetch(url, {
                method: event.data.type,
                headers: {
                  'Content-Type': 'application/json', // Set appropriate headers
                  'Authorization': 'Bearer ' + event.data.token
                },
                ...(event.data.body && { body: JSON.stringify(event.data.body) })
            });
            if (!response.ok) {
                throw new Error((response as any).title)
            }
            const result = await response.json();
            self.postMessage({ type: 'API_RESULT', data: result });
        } catch (e) {
            self.postMessage({ type: 'API_ERROR', data: e })
        }
    }
    self.onerror = (e: any) => {
        throw e
    }
}

let codeToString = intelligentQueryWorkerFunction.toString();
let mainCode = codeToString.substring(codeToString.indexOf('{') + 1, codeToString.lastIndexOf('}'));
let blob = new Blob([mainCode], { type: 'application/javascript' });
let worker = URL.createObjectURL(blob);

export default worker;