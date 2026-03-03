# OTP Verification for Passenger Pickup

## Overview

This document describes the OTP (One-Time Password) verification system implemented to ensure drivers pick up the correct passenger before starting a ride.

## Implementation Details

### Flow

1. **Trip Assignment**: When a trip is created and assigned to a driver:
   - A 6-digit OTP is automatically generated
   - OTP is stored in the database with expiration time (10 minutes)
   - OTP is sent to the passenger via SMS (preferred) or Email (fallback)

2. **Trip Start**: When driver attempts to start the trip:
   - Driver must provide the OTP received by the passenger
   - System validates:
     - OTP is provided
     - OTP matches the stored value
     - OTP has not expired
     - OTP has not been used before
   - If valid, trip status changes to `STARTED`

### Database Schema Changes

Added to `Trip` schema:
- `otp`: string (6-digit OTP)
- `otpExpiresAt`: Date (expiration timestamp)
- `otpVerified`: boolean (verification status)

### API Changes

**Start Trip Endpoint** (`POST /trips/start`)

**Before:**
```json
{
  "tripId": "trip_123456"
}
```

**After:**
```json
{
  "tripId": "trip_123456",
  "otp": "123456"
}
```

### Error Messages

- `OTP_REQUIRED`: OTP is required to start the trip
- `OTP_INVALID`: Invalid OTP provided
- `OTP_EXPIRED`: OTP has expired (valid for 10 minutes)
- `OTP_ALREADY_VERIFIED`: OTP has already been verified

## Notification Service

The notification service supports sending OTP via:
1. **SMS** (preferred): Uses passenger's phone number
2. **Email** (fallback): Uses passenger's email if SMS fails

### Current Implementation

The notification service is currently a **placeholder** that logs messages in development mode. For production, you need to integrate with actual SMS/Email providers.

### Configuring SMS Provider

#### Option 1: Twilio (Recommended)

1. Install Twilio SDK:
```bash
npm install twilio
```

2. Update `trip-service/src/modules/trip/services/notification.service.ts`:
```typescript
async sendSMS(phone: string, message: string): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const client = require('twilio')(accountSid, authToken);
  
  await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });
}
```

3. Set environment variables:
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

#### Option 2: AWS SNS

1. Install AWS SDK:
```bash
npm install @aws-sdk/client-sns
```

2. Update notification service to use AWS SNS

#### Option 3: Other SMS Providers

- MessageBird
- Vonage (formerly Nexmo)
- Plivo
- Any other SMS gateway

### Configuring Email Provider

#### Option 1: Nodemailer with SMTP

1. Install Nodemailer:
```bash
npm install nodemailer
```

2. Update `trip-service/src/modules/trip/services/notification.service.ts`:
```typescript
async sendEmail(email: string, subject: string, message: string): Promise<void> {
  const nodemailer = require('nodemailer');
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: subject,
    text: message,
  });
}
```

3. Set environment variables:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@yourapp.com
```

#### Option 2: SendGrid

1. Install SendGrid SDK
2. Configure with SendGrid API key

#### Option 3: AWS SES

1. Install AWS SDK
2. Configure with AWS credentials

## Security Considerations

1. **OTP Expiration**: OTPs expire after 10 minutes
2. **One-Time Use**: OTP can only be used once (marked as verified)
3. **Rate Limiting**: Consider adding rate limiting for OTP generation
4. **OTP Storage**: OTPs are stored in plain text in the database. For enhanced security, consider hashing OTPs (though this adds complexity)

## Testing

### Development Mode

In development mode (`NODE_ENV=development`), the notification service logs messages instead of actually sending them. Check logs to see:
- OTP generation
- SMS/Email that would be sent
- OTP verification attempts

### Production Mode

In production, ensure:
1. SMS/Email providers are properly configured
2. Environment variables are set
3. Error handling is in place for notification failures

## Example Flow

1. **Passenger requests ride** → Trip created with status `ASSIGNED`
2. **System generates OTP** → `123456` (stored in DB, expires in 10 min)
3. **OTP sent to passenger** → SMS: "Your ride OTP is 123456. Please share this with your driver to start the trip. Valid for 10 minutes."
4. **Driver arrives at pickup** → Passenger shares OTP with driver
5. **Driver starts trip** → `POST /trips/start` with `{ tripId: "trip_123", otp: "123456" }`
6. **System verifies OTP** → Valid → Trip status changes to `STARTED`

## Future Enhancements

1. **OTP Resend**: Allow passengers to request new OTP if expired
2. **OTP via Push Notification**: Send OTP through mobile app push notifications
3. **OTP Hashing**: Store hashed OTPs for enhanced security
4. **OTP Rate Limiting**: Prevent OTP spam/abuse
5. **Multiple OTP Attempts**: Track failed attempts and lock after X attempts


