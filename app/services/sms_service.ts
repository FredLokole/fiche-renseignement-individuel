import env from '#start/env'
import twilio from 'twilio'

/**
 * Service d'envoi des SMS
*/
export default class SmsService
{
    /**
     * Client Twilio
    */
    private static client = twilio
    (
        env.get('TWILIO_ACCOUNT_SID'),
        env.get('TWILIO_AUTH_TOKEN')
    )
}