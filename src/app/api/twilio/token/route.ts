
import { NextResponse } from 'next/server';
import { twilio } from 'twilio';

const AccessToken = require('twilio').jwt.AccessToken;
const VideoGrant = AccessToken.VideoGrant;

export async function POST(request: Request) {
  try {
    const { identity, room } = await request.json();

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const apiKey = process.env.TWILIO_API_KEY_SID;
    const apiSecret = process.env.TWILIO_API_KEY_SECRET;
    
    if (!accountSid || !apiKey || !apiSecret) {
        return NextResponse.json({ error: 'Twilio environment variables not set.' }, { status: 500 });
    }

    const token = new AccessToken(accountSid, apiKey, apiSecret, { identity });
    
    const videoGrant = new VideoGrant({ room });
    token.addGrant(videoGrant);

    return NextResponse.json({ token: token.toJwt() });

  } catch (error: any) {
    console.error('Error generating Twilio token:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate token.' }, { status: 500 });
  }
}
