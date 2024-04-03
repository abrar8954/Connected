/**
 * @format
 */

import { AppRegistry } from 'react-native';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import App from './App';
import { name as appName } from './app.json';
// import BackgroundHeadlessTask from './components/BackgroundHeadlessTask';


// notifee.onBackgroundEvent(async ({ type, detail }) => {
//     const { notification, pressAction } = detail;

//     // Check if the user pressed the "Mark as read" action
//     if (type === EventType.ACTION_PRESS && pressAction.id === 'mark-as-read') {
//         // Update external API
//         //   await fetch(`https://my-api.com/chat/${notification.data.chatId}/read`, {
//         //     method: 'POST',
//         //   });


//         async function onMessageReceived(message) {
//             console.log('message: ', message);
//             const { title, body, largeIcon } = message.data;
//             console.log('title: ', title, '    body: ', body, '   largeIcon: ', largeIcon);


//             // Create a channel (required for Android)
//             const channelId = await notifee.createChannel({
//                 id: 'default',
//                 name: 'Default Channel',
//             });

//             await notifee.displayNotification({
//                 title: title,
//                 body: body,
//                 android: {
//                     // channelId: 'default',
//                     channelId,
//                     largeIcon: largeIcon,
//                     circularLargeIcon: true,
//                     timestamp: Date.now(),
//                     showTimestamp: true,
//                     actions: [
//                         {
//                             title: 'Mark as Read',
//                             pressAction: {
//                                 id: 'read',
//                             },
//                         },
//                     ],
//                 },
//             });

//         }


//         console.log('Woking...');
//         messaging().onMessage(onMessageReceived);
//         messaging().setBackgroundMessageHandler(onMessageReceived);



//         // Remove the notification
//         await notifee.cancelNotification(notification.id);
//     }
// });


// function onMessageReceived(message) {
//     console.log('message: ', message);
//     const { title, body, largeIcon } = message.data;
//     console.log('title: ', title, '    body: ', body, '   largeIcon: ', largeIcon);


//     // Create a channel (required for Android)
//     const channelId = notifee.createChannel({
//         id: 'default',
//         name: 'Default Channel',
//     });

//     notifee.displayNotification({
//         title: title,
//         body: body,
//         android: {
//             // channelId: 'default',
//             channelId,
//             largeIcon: largeIcon,
//             circularLargeIcon: true,
//             timestamp: Date.now(),
//             showTimestamp: true,
//             actions: [
//                 {
//                     title: 'Mark as Read',
//                     pressAction: {
//                         id: 'read',
//                     },
//                 },
//             ],
//         },
//     });

// }

// messaging().setBackgroundMessageHandler(onMessageReceived);

// Register background handler

notifee.onBackgroundEvent(async ({ type, detail }) => {
    const { notification, pressAction } = detail;

    console.log('check your notification...............');

    // Check if the user pressed the "Mark as read" action
    if (type === EventType.ACTION_PRESS && pressAction.id === 'mark-as-read') {


        // Remove the notification
        await notifee.cancelNotification(notification.id);
    }
});

async function onMessageReceived(message) {
    console.log('message: ', message);
    const { title, body, largeIcon, type } = message.data;
    console.log('title: ', title, '    body: ', body, '   largeIcon: ', largeIcon);

    // Create a channel (required for Android)
    const channelId = await notifee.createChannel({
        id: 'important',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
        vibration: true,
    });

    await notifee.displayNotification({
        title: title,
        body: body,
        // importance: AndroidImportance.HIGH,
        android: {
            // channelId: 'default',
            channelId,
            importance: AndroidImportance.HIGH,
            fullScreenAction: {
                id: 'default',
            },
            pressAction: {
                id: 'default',
            },
            largeIcon: largeIcon,
            circularLargeIcon: true,
            timestamp: Date.now(),
            showTimestamp: true,
            actions:
                type == 'chat' ?
                    [
                        {
                            title: 'Mark as Read',
                            pressAction: {
                                id: 'read',
                            },
                        },

                    ]
                    :
                    [
                        {
                            title: '<b>Decline</b>',
                            // '<p style="color:#000; font-size:20px;"><b>Decline</b></p>',
                            pressAction: { id: 'decline' },
                        },
                        {
                            title: '<b>Answer</b>',
                            pressAction: { id: 'default' },
                        },
                    ],
        },
    });

}

// messaging().setBackgroundMessageHandler(onMessageReceived);

messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Message handled in the background!', remoteMessage);
    onMessageReceived(remoteMessage)

});

// Check if app was launched in the background and conditionally render null if so
// function HeadlessCheck({ isHeadless }) {
//     if (isHeadless) {
//         // App has been launched in the background by iOS, ignore
//         return null;
//     }

//     // Render the app component on foreground launch
//     return <App />;
// }

AppRegistry.registerComponent(appName, () => App);
// AppRegistry.registerHeadlessTask('BackgroundHeadlessTask', () => require('BackgroundHeadlessTask'));
// AppRegistry.registerHeadlessTask('DemoTask', () =>  require('DemoTask'));

