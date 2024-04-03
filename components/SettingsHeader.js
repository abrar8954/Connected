import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation, useRoute} from '@react-navigation/native';

const SettingsHeader = () => {
  const route = useRoute();
  const navigation = useNavigation();

  console.log(route);
  return (
    <View style={styles.container}>
      <View style={styles.containerLeft}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={30} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.nameText}>{route.name}</Text>
      </View>
    </View>
  );
};

export default SettingsHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 75,
    paddingHorizontal: '2%',
    backgroundColor: '#128c7e',
  },
  containerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  containerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  nameText: {
    color: '#128c7e',
    fontSize: 22,
    fontWeight: '500',
  },
});
