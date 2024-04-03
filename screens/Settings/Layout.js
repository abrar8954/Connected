import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import SettingsHeader from '../../components/SettingsHeader';

const Layout = ({children}) => {
  return (
    <View>
      <SettingsHeader />
      {children}
    </View>
  );
};

export default Layout;

const styles = StyleSheet.create({});
