import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SettingsHeader from '../components/SettingsHeader';
import Main from './Settings/Main';
import Profile from './Settings/Profile';

const Settings = () => {
  const Stack = createNativeStackNavigator();

  return (
    <>
      <Stack.Navigator>
        <Stack.Screen
          options={{title: 'Settings'}}
          name="Main"
          component={Main}
        />
        <Stack.Screen name="Profile" component={Profile} />
      </Stack.Navigator>
    </>
  );
};

export default Settings;
