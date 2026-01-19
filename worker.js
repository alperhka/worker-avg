import 'dotenv/config'
import { Camunda8 } from '@camunda8/sdk'
import { getServerData } from './api.js'
import { extractVariables } from './utils.js'

console.log('ZEEBE_CLIENT_ID AKTUELL:', process.env.ZEEBE_CLIENT_ID)

const camunda = new Camunda8()
const zeebe = camunda.getZeebeGrpcApiClient()

console.log('Worker gestartet und wartet auf Jobs')

zeebe.createWorker({
  taskType: 'risk-analysis',
  taskHandler: (job) => {
    console.log({ jobKey: job.key }, 'Starte GET-Request an Server');

    return getServerData(process.env.JSON_SERVER_URL)
      .then((data) => {
        console.log('JSON vom Server:', JSON.stringify(data, null, 2))
        return data
      })
      .then((data) => extractVariables(data))
      .then((camundaVars) => job.complete(camundaVars))
      .then(() => console.log({ jobKey: job.key }, 'Job erfolgreich abgeschlossen'))
      .catch((err) => job.fail(err.message));
  }
});
