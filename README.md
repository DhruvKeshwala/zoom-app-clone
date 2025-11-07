# Chime Video Calling Project - Setup Guide

This is an Amazon Chime SDK-based video calling web application that enables one-on-one and group video calls with features like background blur, custom backgrounds, reactions, gifts, and more.

## Prerequisites

1. **WAMP Server** (or any local web server)
   - The project is located in `C:\wamp64\www\chime`
   - Ensure WAMP is running and Apache is active

2. **Modern Web Browser**
   - Chrome, Firefox, Edge, or Safari (latest versions)
   - HTTPS or localhost required for camera/microphone access

3. **Internet Connection**
   - Required for CDN resources (Vue.js, Bootstrap, Tailwind CSS)
   - Required for external services (WebSocket handler, Chime SDK)

## Quick Setup

### Step 1: Verify WAMP Server is Running

1. Start WAMP Server
2. Ensure the Apache service is running (green icon in system tray)
3. Verify the project is accessible at: `http://localhost/chime/`

### Step 2: Open the Application

1. Open your web browser
2. Navigate to either:
   - `http://localhost/chime/` (will automatically load `callFlow.html` thanks to `.htaccess`)
   - `http://localhost/chime/callFlow.html` (direct link)
3. The application should load automatically

### Step 3: Test the Application

1. **Enter User IDs:**
   - In the "Debug Controls" section, enter:
     - Your User ID in the "Your ID" field
     - Target User ID in the "Target User ID" field

2. **Connect to Socket:**
   - Click "Register Logged In (Connect Socket)" button
   - This initializes the WebSocket connection

3. **Start a Call:**
   - Choose call type: "Instant one on one"
   - Select your role: "Host", "Collaborator", or "Attendee"
   - Click "Start Video Instant Call" or "Start Audio Instant Call"

4. **Accept/Reject Calls:**
   - When receiving a call, use the "Accept" or "Reject" buttons

## Project Structure

```
chime/
├── callFlow.html              # Main entry point
├── callFlowHandler.js         # Call flow orchestration
├── chimeHandler.js            # Chime meeting handler
├── coreChime.js               # Core Chime SDK wrapper
├── camMicPermissionsHandler.js # Camera/Mic permissions
├── debugLogger.js             # Debug logging utility
├── script.js                  # Tailwind CSS configuration
├── style.css                  # Custom styles
├── assets/                    # Images, icons, SVGs
├── backgrounds/               # Background images
└── vue_to_integrate/          # Vue components (for future use)
```

## Key Features

- ✅ **Video/Audio Calls** - One-on-one and group calls
- ✅ **Background Effects** - Blur and custom backgrounds
- ✅ **Reactions** - Send emoji reactions during calls
- ✅ **Gifts** - Send virtual gifts
- ✅ **Chat** - Text messaging during calls
- ✅ **Permissions** - Camera and microphone permission handling
- ✅ **Role-Based UI** - Host, Collaborator, and Attendee roles
- ✅ **Automatic Layout** - Dynamic video grid layout

## Configuration

### API Endpoints

The project uses the following Lambda endpoints (configured in `chimeHandler.js` and `callFlowHandler.js`):

- **Scylla Database API:** `https://fns5h6php6v5qalzaoxmcq532y0dzrro.lambda-url.ap-northeast-1.on.aws/`
- **Chime Meeting API:** `https://huugn2oais26si45yoqoui6byu0iqhtl.lambda-url.ap-northeast-1.on.aws/`

### External Services

- **WebSocket Handler:** `https://playground.codelinden.com/webSocket/SocketHandler.js`
- **Chime SDK:** `https://fs.codelinden.com/wp-content/plugins/fansocial/assets/chime-final-test/chime.min.js`

## Troubleshooting

### Issue: Camera/Microphone Not Working

**Solution:**
- Ensure you're using HTTPS or localhost
- Check browser permissions for camera/microphone
- Click "Request Both" button in Cam/Mic Actions section
- Verify camera/microphone are not being used by other applications

### Issue: WebSocket Connection Failed

**Solution:**
- Check internet connection
- Verify the external SocketHandler.js is accessible
- Check browser console for CORS errors

### Issue: Meeting Not Joining

**Solution:**
- Verify User IDs are entered correctly
- Check that "Register Logged In" was clicked first
- Review the debug log output for errors
- Ensure both users have registered/connected

### Issue: Video Not Displaying

**Solution:**
- Check camera permissions
- Verify camera is not blocked by browser
- Try refreshing the page
- Check browser console for errors

## Development

### Testing Functions

The application provides console functions for testing:

```javascript
// Test CORS for APIs
testScyllaDatabaseCORS()
testChimeMeetingCORS()
testAllAPIsCORS()

// Generate meeting links
generateMeetingLinks()

// Create role-based meeting
generateRoleBasedMeeting()

// Manual layout testing
showTestTiles()      // Show all video containers
hideTestTiles()      // Hide all video containers
autoLayout.applyLayout('layout-name')  // Apply specific layout
```

### Debug Logging

All debug information is displayed in the "ChimeDebugLog" section at the bottom of the page. This includes:
- Connection status
- Meeting events
- Error messages
- State changes

## Browser Permissions

The application requires the following browser permissions:

1. **Camera** - For video calls
2. **Microphone** - For audio/video calls
3. **Notifications** - (Optional) For incoming call alerts

These permissions are requested automatically when you start a call or click "Request Both" in the Cam/Mic Actions section.

## Notes

- This is a frontend-only application
- All dependencies are loaded from CDNs (no npm/node_modules required)
- The application uses Vue.js 3 for UI components
- Bootstrap 5 and Tailwind CSS are used for styling
- The project is designed to work with a backend WebSocket server for signaling

## Support

For issues or questions:
1. Check the browser console for error messages
2. Review the debug log output
3. Verify all prerequisites are met
4. Ensure WAMP server is running correctly

