___TERMS_OF_SERVICE___

By creating or modifying this file you agree to Google Tag Manager's Community
Template Gallery Developer Terms of Service available at
https://developers.google.com/tag-manager/gallery-tos (or such other URL as
Google may provide), as modified from time to time.


___INFO___

{
  "type": "TAG",
  "id": "cvt_temp_public_id",
  "version": 1,
  "securityGroups": [],
  "displayName": "Utekos GA4 delivery receipt",
  "brand": {"id": "brand_utekos", "displayName": "Utekos"},
  "description": "Report tag 4 execution after the event. No provider requests, visitor data or secrets.",
  "containerContexts": ["SERVER"]
}

___TEMPLATE_PARAMETERS___

[]

___SANDBOXED_JS_FOR_SERVER___

const addEventCallback = require('addEventCallback');
const getRequestHeader = require('getRequestHeader');
const getEventData = require('getEventData');
const sendHttpRequest = require('sendHttpRequest');
const createRegex = require('createRegex');
const testRegex = require('testRegex');
const JSON = require('JSON');
const token = getRequestHeader('x-utekos-receipt');
if (token && testRegex(createRegex('^[a-f0-9-]{36}[.][0-9]{10}[.][a-f0-9]{64}$'), token)) {
  const id = getEventData('event_id') || '';
  const name = getEventData('event_name') || '';
  const eventId = testRegex(createRegex('^[a-fA-F0-9-]{36}$'), id) ? id : '';
  const eventName = testRegex(createRegex('^[a-zA-Z][a-zA-Z0-9_]{0,39}$'), name) ? name : 'other';
  addEventCallback((containerId, event) => {
    let status = 'missing';
    let durationMs = 0;
    for (let i = 0; i < event.tags.length; i++) {
      const tag = event.tags[i];
      if (tag.id == 4) {
        status = tag.status || 'unknown';
        durationMs = tag.executionTime || 0;
      }
    }
    sendHttpRequest('https://utekos.no/api/sgtm/receipt', {
      method: 'POST',
      headers: {'content-type': 'application/json', 'x-utekos-receipt': token},
      timeout: 4000
    }, JSON.stringify({eventId: eventId, eventName: eventName, status: status, durationMs: durationMs}));
  });
}
data.gtmOnSuccess();

___SERVER_PERMISSIONS___

[
  {
    "instance": {
      "key": {
        "publicId": "read_event_metadata",
        "versionId": "1"
      }
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "read_event_data",
        "versionId": "1"
      },
      "param": [
        {
          "key": "eventDataAccess",
          "value": {
            "type": 1,
            "string": "any"
          }
        }
      ]
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "read_request",
        "versionId": "1"
      },
      "param": [
        {
          "key": "requestAccess",
          "value": {
            "type": 1,
            "string": "specific"
          }
        },
        {
          "key": "headersAllowed",
          "value": {
            "type": 8,
            "boolean": true
          }
        },
        {
          "key": "headerAccess",
          "value": {
            "type": 1,
            "string": "specific"
          }
        },
        {
          "key": "headerWhitelist",
          "value": {
            "type": 2,
            "listItem": [
              {
                "type": 3,
                "mapKey": [
                  {
                    "type": 1,
                    "string": "headerName"
                  }
                ],
                "mapValue": [
                  {
                    "type": 1,
                    "string": "x-utekos-receipt"
                  }
                ]
              }
            ]
          }
        },
        {
          "key": "queryParameterAccess",
          "value": {
            "type": 1,
            "string": "any"
          }
        }
      ]
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "send_http",
        "versionId": "1"
      },
      "param": [
        {
          "key": "allowedUrls",
          "value": {
            "type": 1,
            "string": "specific"
          }
        },
        {
          "key": "urls",
          "value": {
            "type": 2,
            "listItem": [
              {
                "type": 1,
                "string": "https://utekos.no/api/sgtm/receipt"
              }
            ]
          }
        }
      ]
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  }
]

___NOTES___

Mirror GA4 firing and blocking rules. Never infer a provider HTTP result from tag execution.
