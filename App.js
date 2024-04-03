import { createContext, useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import auth from '@react-native-firebase/auth';
import store from './redux/store';
import { Provider } from 'react-redux';
import NavigationComponent from './screens/NavigationComponent';
import { View } from 'react-native';
import { reload } from './redux/actions';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MyProvider from './screens/MyProvider';
import { removeAllStatusDataMoreThan24 } from './utils/helper';
// import VIForegroundService from '@voximplant/react-native-foreground-service';
// import BackgroundFetch from 'react-native-background-fetch';
// import notifee from '@notifee/react-native';
// import messaging from '@react-native-firebase/messaging';

function App() {
  // const [authenticated, setAuthenticated] = useState(false);

  // useEffect(() => {
  //   auth().onAuthStateChanged(user => {
  //     if (user) {
  //       console.log(user);
  //       setAuthenticated(true);
  //     } else {
  //       setAuthenticated(false);
  //     }
  //   });
  // }, []);

  // useEffect(() => {
  //   console.log('Yes it is');
  //   reload();
  // }, [])

  //   useEffect(() => {
  //     createChannel();
  //   }, [])

  //   const createChannel = async () => {
  //     const channelConfig = {
  //       id: 'channelId',
  //       name: 'Channel name',
  //       description: 'Channel description',
  //       enableVibration: false
  //     };
  //     await VIForegroundService.getInstance().createNotificationChannel(channelConfig);
  //   }

  //   const startForegroundService = async () => {
  //     const notificationConfig = {
  //         channelId: 'channelId',
  //         id: 3456,
  //         title: 'Title',
  //         text: 'Some text',
  //         icon: 'ic_icon',
  //         button: 'Some text',
  //     };
  //     try {
  //         await VIForegroundService.getInstance().startService(notificationConfig);
  //     } catch (e) {
  //         console.error(e);
  //     }
  // }

  // const stopForegroundService = async () => {
  //   await VIForegroundService.getInstance().stopService();
  // }


  useEffect(() => {
    removeAllStatusDataMoreThan24();
  }, [])


  return (
    <MyProvider>
      <SafeAreaProvider>
        <Provider store={store}>
          <NavigationComponent />
        </Provider>
      </SafeAreaProvider>
    </MyProvider>

    // <View style={{flex: 1, backgroundColor: 'red'}}>

    // </View>
  );
}

export default App;
