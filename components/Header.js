import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState, useEffect } from 'react';
import Dropdown from './Dropdown';
import IconA from 'react-native-vector-icons/SimpleLineIcons';
import auth from '@react-native-firebase/auth';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { clearUser, setLoginFlowComplete } from '../redux/slices/auth';
import { Colors } from '../utils/colors';
import { Icon } from '@rneui/themed';

const Header = ({ setModalVisible, startAnimation, btnClicked, setBtnCliked }) => {
  const [dropDownVisible, setDropDownVisible] = useState(false);
  const dispatch = useDispatch();

  const navigation = useNavigation();

  const toggleDropdown = () => {
    setDropDownVisible(!dropDownVisible);
  };

  const options = [
    {
      title: 'Settings',
      handler: () => {
        navigation.navigate('Settings');
      },
    },
    {
      title: 'Logout',
      handler: () => {
        dispatch(clearUser());
        auth().signOut();
      },
    },
  ];


  return (
    <View style={styles.header}>
      <Text style={styles.headingTextStyle}>Connected</Text>
      <View style={{ flexDirection: 'row' }}>
        <TouchableOpacity style={{ marginRight: 8 }} onPress={() => {
          // startAnimation()
          // setBtnCliked(!btnClicked)
          setModalVisible(true)
        }}>
          <Icon style={{}} size={22} name='search1' color="white" type='antdesign' />
        </TouchableOpacity>
        <TouchableOpacity style={{ marginRight: '2%' }} onPress={toggleDropdown}>
          <IconA name="options-vertical" size={20} color={'#fff'} />
        </TouchableOpacity>
        <Dropdown
          options={options}
          setDropDownVisible={setDropDownVisible}
          dropDownVisible={dropDownVisible}
        />
      </View>

    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
  },
  headingTextStyle: {
    fontSize: 22,
    textAlign: 'center',
    fontWeight: '500',
    marginVertical: 15,
    color: '#fff',
    marginLeft: '2%',
  },
});
