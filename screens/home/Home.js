import React, { useEffect, useState, useContext, useRef } from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import Chats from './ChatsList';
import ContactsList from '../ContactsList';
import Header from '../../components/Header';
import { Colors } from '../../utils/colors';
import IconMCI from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text, TouchableOpacity, Modal, View, TextInput, FlatList, Animated, Easing, Dimensions } from 'react-native';
// import { navigation } from '../utils/helper';
import { useNavigation } from '@react-navigation/native';
import UpdatesScreen from './updates_screen/UpdatesScreen';
import CallsScreen from './CallsScreen';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import SplashScreen from 'react-native-splash-screen'
import { fetchFriends } from '../../utils/helper';
import { Icon } from '@rneui/themed';
import ChatCard from '../../components/ChatCard';
import MyContext from '../MyContext';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const Tab = createMaterialTopTabNavigator();

const Home = () => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchValue, setSearchValue] = useState(friends);
  const [searchTxt, setSearchTxt] = useState('');
  // const [friends, setFriends] = useState([]);
  const { friends, statusUnSeen, } = useContext(MyContext);
  const widthScreen = Dimensions.get('window').width;
  const borderRadiusTemp = widthScreen / 2;
  const animWidth = useRef(new Animated.Value(0)).current;
  const animBorder = useRef(new Animated.Value(0)).current;
  const [btnClicked, setBtnCliked] = useState(false);


  const startAnimation = () => {
    Animated.timing(animWidth, {
      toValue: btnClicked ? 0 : widthScreen,
      duration: 1000,
      useNativeDriver: false, // Ensure this is false for width animation
    }).start();

    Animated.spring(animBorder, {
      toValue: btnClicked ? borderRadiusTemp : 0,
      useNativeDriver: false,
    }).start();
  }


  useEffect(() => {
    // console.log('hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh');
    // SplashScreen.hide();
    messaging().onNotificationOpenedApp(remoteMessage => {
      // console.log(
      //   'Notification caused app to open from background state:',
      //   remoteMessage.data,
      // );
      // navigation.navigate('ChatScreen');
      navigation.navigate('ChatScreen', {
        participant: {
          id: remoteMessage.data.number,
          participantName: remoteMessage.data.title,
          participantImage: remoteMessage.data.largeIcon,
          uid: remoteMessage.data.uid
        }

      });
    });

    // Check whether an initial notification is available
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          // console.log(
          //   'Notification caused app to open from quit state:',
          //   remoteMessage.data,
          // );
          // navigation.navigate('ChatScreen');
          navigation.navigate('ChatScreen', {
            participant: {
              id: remoteMessage.data.number,
              participantName: remoteMessage.data.title,
              participantImage: remoteMessage.data.largeIcon,
              uid: remoteMessage.data.uid
            }

          });
        }
      });

  }, []);


  useEffect(() => {
    if (searchTxt.length > 0) {
      searchFilter(searchTxt);
    }
    else {
      setSearchValue(friends)
    }
  }, [searchTxt]);

  const searchFilter = (text) => {
    console.log('text ', text);
    if (text) {
      const newData = friends.filter((item) => {
        console.log('item----------------- ', item);
        const itemData = item?.participantName ? item?.participantName?.toUpperCase() : ''.toUpperCase()

        const textData = text?.toUpperCase();
        console.log('Check1');
        return itemData.indexOf(textData) > -1;


      })
      console.log('Check2');
      setSearchValue(newData);
    } else {
      console.log('Check3');
      setSearchValue(friends);
    }
    console.log('Check4');
  }

  // useEffect(() => {
  //   // Use an asynchronous function to fetch and set the data
  //   const fetchData = async () => {
  //     try {
  //       const friends = await fetchFriends()
  //       setFriends(friends)

  //     } catch (error) {
  //       console.error('Error fetching signed up users:', error);

  //     }
  //   };

  //   fetchData();
  // }, []);
  console.log(statusUnSeen, 'statusUnSeen--')



  return (
    <>
      <Header setModalVisible={setModalVisible} startAnimation={startAnimation} setBtnCliked={setBtnCliked} btnClicked={btnClicked} />
      <Tab.Navigator
        screenOptions={{
          tabBarLabelStyle: { fontSize: 14, fontWeight: '500', color: '#fff', textTransform: 'none' },
          tabBarStyle: {
            backgroundColor: Colors.primary,
          },
          tabBarIndicatorStyle: {
            backgroundColor: '#fff',
          },
        }}>
        {/* <Icon name="account-group" size={20} color={'#fff'} /> */}
        <Tab.Screen name="Chats" component={Chats} />



        <Tab.Screen name="Updates" component={UpdatesScreen} options={{
          tabBarBadge: () => (
            // <View style={{ backgroundColor: '#B3DDD1', borderRadius: 5, width: 10, height: 10,  }}>
            <View style={{ backgroundColor: '', height: 35, width: 27, justifyContent: 'center', paddingTop: 12 }}>
              {/* You can add any content inside the badge, like a dot or text */}
              {/* For a dot, you can use another View with a smaller size and the desired color */}
              {/* <View style={{ backgroundColor: '#B3DDD1', borderRadius: 5, width: 10, height: 10 }} /> */}
              <View style={{ width: 6, height: 6, borderRadius: 6 / 2, backgroundColor: '#B3DDD1', opacity: statusUnSeen.length > 0 ? 1 : 0 }} />
            </View>
          ),
        }} />

        <Tab.Screen name="Calls" component={CallsScreen} />
        {/* <Tab.Screen name="ContactsList" component={ContactsList} /> */}
      </Tab.Navigator>
      <TouchableOpacity style={{ padding: 12, backgroundColor: '#008069', width: 55, height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', position: 'absolute', bottom: 15, right: 15 }}
        onPress={() => navigation.navigate('ContactsList')}>
        <IconMCI name="comment-text" size={24} color={'#fff'} />
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          Alert.alert('Modal has been closed.');
          setModalVisible(!modalVisible);
        }}>
        <View style={{ flex: 1, }}>

          <View style={{ width: '100%', height: searchTxt.length > 0 ? '100%' : 110, backgroundColor: '#fff' }}>

            <View style={{
              flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, backgroundColor: '#F3F3F3', borderRadius: 30,
              height: 55,
              width: '90%',
              marginTop: 15,
              marginLeft: 20
            }}>

              <TouchableOpacity onPress={() => { setModalVisible(false) }}>
                <Icon style={{}} size={22} name='arrowleft' color="black" type='antdesign' />
              </TouchableOpacity>

              <TextInput
                style={{
                  color: '#3F3F3F',
                  width: '80%',
                  marginLeft: 20,

                }}
                value={searchTxt}
                placeholder="Search"
                onChangeText={(search) => {
                  setSearchTxt(search)
                }} />

              <TouchableOpacity onPress={() => { }}>
                <Icon style={{}} size={22} name='search1' color="black" type='antdesign' />
              </TouchableOpacity>

            </View>
            {
              searchTxt.length > 0 ?
                <View style={{ flex: 1 }}>
                  <FlatList data={searchValue} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {
                    console.log('itemSearchScreen: ', item);
                    return (

                      <ChatCard navigation={navigation} chat={item} isShowTime={true} />
                    )
                  }} />
                </View>
                :
                null
            }


          </View>

        </View>
      </Modal>

      {/* //animated search bar
      <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'flex-end', }}>
        <Animated.View style={{ height: searchTxt.length > 0 ? '100%' : 110, backgroundColor: '#fff', width: animWidth, borderRadius: animBorder }}>

          <View style={{ width: '100%', height: searchTxt.length > 0 ? '100%' : 110, backgroundColor: '#fff', borderRadius: btnClicked ? 0 : 200 }}>

            <View style={{
              flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, backgroundColor: '#F3F3F3', borderRadius: 30,
              height: btnClicked ? 55 : 0,
              width: btnClicked ? '90%' : 0,
              marginTop: 15,
              marginLeft: 20
            }}>

              <TouchableOpacity onPress={() => {
                setSearchTxt('')
                startAnimation()
                setBtnCliked(!btnClicked)
              }}>
                <Icon style={{}} size={btnClicked ? 22 : 0} name='arrowleft' color="black" type='antdesign' />
              </TouchableOpacity>

              <TextInput
                style={{
                  color: '#3F3F3F',
                  width: btnClicked ? '80%' : 0,
                  marginLeft: 20,

                }}
                value={searchTxt}
                placeholder="Search"
                onChangeText={(search) => {
                  setSearchTxt(search)
                }} />

              <TouchableOpacity onPress={() => { }}>
                <Icon style={{}} size={btnClicked ? 22 : 0} name='search1' color="black" type='antdesign' />
              </TouchableOpacity>

            </View>
            {
              searchTxt.length > 0 ?
                <View style={{ flex: 1 }}>
                  <FlatList data={searchValue} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {
                    console.log('itemSearchScreen: ', item);
                    return (

                      <ChatCard navigation={navigation} chat={item} />
                    )
                  }} />
                </View>
                :
                null
            }


          </View>

        </Animated.View>
      </View> */}



    </>
  );
};

export default Home;
