import { useEffect } from 'react';
import notifee from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';

// module.exports = async taskData => {
//     // do stuff
//     async function onMessageReceived(message) {
//         console.log('message: ', message);
//         const { title, body, largeIcon } = message.data;
//         console.log('title: ', title, '    body: ', body, '   largeIcon: ', largeIcon);


//         // Create a channel (required for Android)
//         const channelId = await notifee.createChannel({
//             id: 'default',
//             name: 'Default Channel',
//         });

//         await notifee.displayNotification({
//             title: title,
//             body: body,
//             android: {
//                 // channelId: 'default',
//                 channelId,
//                 largeIcon: largeIcon,
//                 circularLargeIcon: true,
//                 timestamp: Date.now(),
//                 showTimestamp: true,
//                 actions: [
//                     {
//                         title: 'Mark as Read',
//                         pressAction: {
//                             id: 'read',
//                         },
//                     },
//                 ],
//             },
//         });

//     }

//     // useEffect(() => {
//     //     console.log('Woking...');
//     //     messaging().onMessage(onMessageReceived);
//     //     messaging().setBackgroundMessageHandler(onMessageReceived);
//     // }, [])


//     messaging().setBackgroundMessageHandler(onMessageReceived);


// };




module.exports = async (taskData) => {
    
    console.log("Hey this is a headless JS task");

    async function onMessageReceived(message) {
        console.log('message: ', message);
        const { title, body, largeIcon } = message.data;
        console.log('title: ', title, '    body: ', body, '   largeIcon: ', largeIcon);


        // Create a channel (required for Android)
        const channelId = await notifee.createChannel({
            id: 'default',
            name: 'Default Channel',
        });

        await notifee.displayNotification({
            title: title,
            body: body,
            android: {
                // channelId: 'default',
                channelId,
                largeIcon: largeIcon,
                circularLargeIcon: true,
                timestamp: Date.now(),
                showTimestamp: true,
                actions: [
                    {
                        title: 'Mark as Read',
                        pressAction: {
                            id: 'read',
                        },
                    },
                ],
            },
        });

    }

    messaging().setBackgroundMessageHandler(onMessageReceived);

    return;
};