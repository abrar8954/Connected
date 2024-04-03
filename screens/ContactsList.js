import React, { useEffect, useState, useRef } from 'react';
import {
  FlatList,
  View,
  Text,
  StyleSheet,
  PermissionsAndroid,
  TouchableOpacity,
  Image,
  ScrollView,
  Animated,
  TextInput,
  Dimensions,
  Modal,
  ToastAndroid
} from 'react-native';
import Contacts from 'react-native-contacts';
import { fetchAllSignedUpUsers } from '../utils/helper';
import IconFA from 'react-native-vector-icons/FontAwesome';
import IconSLI from 'react-native-vector-icons/SimpleLineIcons';
import IconIi from 'react-native-vector-icons/Ionicons';
import { Colors } from '../utils/colors';
import { useNavigation } from '@react-navigation/native';
import Dropdown from '../components/Dropdown';
import ContactListNewItem from '../components/reusable_components/ContactListNewItem';
import ExpandedImage from '../components/ExpandedImage';
import { images } from '../assets';
import { Icon } from '@rneui/themed';
import ChatCard from '../components/ChatCard';
import SMS from 'react-native-sms';


const ContactsList = () => {
  const [contacts, setContacts] = useState([]);
  const [appContactsOnWhatsApp, setAppContactsOnWhatsapp] = useState([]);
  const [appContactsNotOnWhatsApp, setAppContactsNotOnWhatsapp] = useState([]);
  const [dropDownVisible, setDropDownVisible] = useState(false);
  const [allSignedUpUsers, setAllSignedUpUsers] = useState([]);
  const navigation = useNavigation();
  const [searchValue, setSearchValue] = useState([]);
  const [searchTxt, setSearchTxt] = useState('');
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);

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

  useEffect(() => {
    // Use an asynchronous function to fetch and set the data
    const fetchData = async () => {
      try {
        const signedUpUsers = await fetchAllSignedUpUsers();
        setAllSignedUpUsers(signedUpUsers);
        console.log(signedUpUsers, '----yes----');
      } catch (error) {
        console.error('Error fetching signed up users:', error);
      }
    };

    fetchData();
  }, []);

  // Request permissions to access contacts
  useEffect(() => {
    const requestContactsPermission = async () => {
      try {
        const status = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
        );

        if (status === PermissionsAndroid.RESULTS.GRANTED) {
          fetchContacts();
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
            {
              title: 'Contacts Permission',
              message: 'This app needs access to your contacts.',
              buttonPositive: 'Allow',
            },
          );

          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            fetchContacts();
          } else {
            console.log('Contacts permission denied');
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    requestContactsPermission();

    // try {
    //   PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS, {
    //     title: 'Contacts',
    //     message: 'This app would like to view your contacts.',
    //     buttonPositive: 'Please accept bare mortal',
    //   })
    //     .then((res) => {
    //       console.log('Permission: ', res);
    //       Contacts.getAll()
    //         .then((contacts) => {
    //           // work with contacts
    //           console.log(contacts);
    //         })
    //         .catch((e) => {
    //           console.log(e);
    //         });
    //     })
    //     .catch((error) => {
    //       console.error('Permission error: ', error);
    //     });
    // } catch (error) {
    //   console.log('error: ', error);
    // }


  }, []);

  const getUsersOnWhatsapp = async () => {

    // Create a new array to store the merged results
    let newArray = [...contacts].map(item1 => {
      // Check if there is a matching item in array2
      const matchingItem = [...allSignedUpUsers].find(item2 => item2.phoneNumber === item1.phoneNumbers[0]?.number);

      // If a match is found, include it in the newArray
      if (matchingItem) {
        return { ...item1, msg: true, displayName: matchingItem.displayName, photoURL: matchingItem.photoURL, uid: matchingItem.uid };
      }

      // If no match is found, return null (or any other suitable value) to filter it out
      return null;
    });

    // Filter out null values to get only the matching items in newArray
    newArray = newArray.filter(item => item !== null);

    console.log(newArray, '-----newArray-----');

    setAppContactsOnWhatsapp(newArray)

  };

  useEffect(() => {
    if (contacts.length > 0) {
      getUsersOnWhatsapp();
    }
  }, [contacts, allSignedUpUsers,]);



  const getUsersNotOnWhatsapp = async () => {

    // Create a new array to store the merged results
    let newArray = [...contacts].map(item1 => {
      // Check if there is a matching item in array2
      const matchingItem = [...allSignedUpUsers].find(item2 => item2.phoneNumber === item1.phoneNumbers[0]?.number);

      // If a match is found, include it in the newArray
      if (!matchingItem) {
        return item1;
      }

      // If no match is found, return null (or any other suitable value) to filter it out
      return null;
    });

    // Filter out null values to get only the matching items in newArray
    newArray = newArray.filter(item => item !== null);

    setAppContactsNotOnWhatsapp(newArray)

  };

  useEffect(() => {
    if (contacts.length > 0) {
      getUsersNotOnWhatsapp();
    }
  }, [contacts, allSignedUpUsers,]);

  const fetchContacts = () => {
    Contacts.getAll()
      .then(contacts => {

        setContacts(contacts);
      })
      .catch(error => {
        console.error(error);
      });
  };

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };


  const keyExtractor = item => item?.recordID?.toString();

  const renderItemOnWhatsApp = ({ item }) => {
    //In need to ask this from aashan bahi, this is good or not approach?
    // console.log(item.phoneNumbers[0].number, '---itemyessssssssssssssssssss----');

    // for (let index = 0; index < allSignedUpUsers.length; index++) {

    //   // console.log(allSignedUpUsers.length, '---length---');
    //   // console.log(allSignedUpUsers[index], '---allSignedUpUsers[index]---');

    //   // console.log(allSignedUpUsers[index].phoneNumber, '---itemnooooooooooooooooo----');
    //   // console.log('-------------------Start Execution----------------------------');
    //   // allSignedUpUsers.map(item1 => {
    //   // console.log('item.phoneNumbers[0].number: ', item.phoneNumbers[0].number);
    //   // console.log('item1.phoneNumber: ', allSignedUpUsers[index].phoneNumber);
    //   // console.log(item.phoneNumbers[0].number === allSignedUpUsers[index].phoneNumber);

    //   if (item.phoneNumbers[0].number === allSignedUpUsers[index].phoneNumber) {
    //     return (
    //       <View style={[styles.contactItem, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
    //         <Text style={{ color: 'black', fontSize: 18 }}>{item.displayName}</Text>
    //         <TouchableOpacity style={{ marginRight: '2%' }} onPress={() => navigation.navigate('ChatScreen', {

    //           participant: {
    //             id: allSignedUpUsers[index].phoneNumber,
    //             name: allSignedUpUsers[index].displayName,
    //             image: allSignedUpUsers[index].photoURL,
    //           }

    //         })}>
    //           <Icon name="comment" size={20} color={Colors.primary} />
    //         </TouchableOpacity>
    //       </View>
    //     );
    //   }
    //   return (
    //     <View style={styles.contactItem}>
    //       <Text style={{ color: 'black', fontSize: 18 }}>{item.displayName}</Text>
    //     </View>
    //   );

    //   // });
    // }
    // if(item.displayName === 'Arsal'){
    //   console.log(item.phoneNumbers[0].number, 'item.displayName');
    // }

    // console.log(item?.msg, 'item.msg');
    // if (item.displayName == 'inham hostel') {
    //   console.log(item, 'item');
    // }

    // console.log('item1: ', item);

    if (item?.msg && item?.photoURL) {
      // console.log(item.msg && item.mes, 'item message')
      // console.log('item: ', item);

      return (
        <View style={[styles.contactItem, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>

          <TouchableOpacity style={styles.touchableMain} onPress={() => navigation.navigate('ChatScreen', {
            participant: {
              id: item.phoneNumbers[0].number,
              participantName: item.displayName,
              participantImage: item.photoURL,
              uid: item.uid
            }

          })}>

            <TouchableOpacity onPress={toggleModal}>
              <Image style={styles.image} source={{ uri: item.photoURL }} />
            </TouchableOpacity>

            <View style={styles.messageContainer}>
              <View style={styles.messageContent}>
                <Text style={styles.participantName}>{item.displayName}</Text>
                <Text style={{
                  color: '#7A7E81',
                  fontSize: 14,
                  fontWeight: '500',
                }}>Hey there! I am using Whatsapp.</Text>
                {/* <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={styles.messageText}>
              {lastMessage.sender}: {truncatedMessage}
            </Text> */}
              </View>
              {/* <Text style={styles.timeText}>{lastMessage.time}</Text> */}
            </View>
            <ExpandedImage
              image={{ uri: item.photoURL }}
              isModalVisible={isModalVisible}
              toggleModal={toggleModal}
            />

          </TouchableOpacity>
        </View >


        // <View style={[styles.contactItem, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        //   <Text style={{ color: 'black', fontSize: 18 }}>{item.displayName}</Text>

        //   <TouchableOpacity style={{ marginRight: '2%' }} onPress={() => navigation.navigate('ChatScreen', {

        //     // participant: {
        //     //   id: allSignedUpUsers[index].phoneNumber,
        //     //   name: allSignedUpUsers[index].displayName,
        //     //   image: allSignedUpUsers[index].photoURL,
        //     // }
        //     participant: {
        //       id: item.phoneNumbers[0].number,
        //       participantName: item.displayName,
        //       participantImage: item.photoURL,
        //     }

        //   })}>

        //     <IconFA name="comment" size={20} color={Colors.primary} />
        //     {/* <Image source={{ uri: item.photoURL }} /> */}
        //     {/* </View> */}

        //   </TouchableOpacity>
        // </View>
      );
    }
    //     return (

    //       <View style={styles.contactItem}>
    //         {/* <Svg xmlns="http://www.w3.org/2000/svg" width="340" height="340">
    //           <path fill="#DDD" d="m169,.5a169,169 0 1,0 2,0zm0,86a76,76 0 1
    // 1-2,0zM57,287q27-35 67-35h92q40,0 67,35a164,164 0 0,1-226,0"/>
    //         </Svg> */}
    //         <View style={{ flexDirection: 'row' }}>
    //           <Image style={styles.image} source={images.profile} />
    //           <Text style={{ color: 'black', fontSize: 18, marginLeft: 10 }}>{item.displayName}</Text>
    //         </View>

    //       </View>
    //       // <View style={styles.contactItem}>
    //       //   <Text style={{ color: 'black', fontSize: 18 }}>{item.displayName}</Text>
    //       // </View>
    //     );

  };

  const renderItemNotOnWhatsApp = ({ item }) => {
    if (!(item?.msg && item?.photoURL)) {
      return (

        <View style={styles.contactItem}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image style={styles.image} source={images?.profile} />
            <Text style={{ color: 'black', fontSize: 18, marginLeft: 10, maxWidth: 210 }}>{item?.displayName}</Text>
          </View>

          <TouchableOpacity onPress={() => { sendWhatsAppLinkAtSms(item.phoneNumbers[0].number) }}>
            <Text style={{ color: '#128c7e', fontSize: 18, marginLeft: 10 }}>Invite</Text>
          </TouchableOpacity>

        </View>
      );
    }

  };

  useEffect(() => {
    if (searchTxt.length > 0) {
      searchFilter(searchTxt);
    }
    else {
      setSearchValue('')
    }
  }, [searchTxt]);

  const searchFilter = (text) => {
    console.log('text ', text);
    if (text) {
      const newData = appContactsOnWhatsApp.filter((item) => {
        console.log('item----------------- ', item);
        const itemData = item?.displayName ? item?.displayName?.toUpperCase() : ''.toUpperCase()

        const textData = text?.toUpperCase();
        console.log('Check1');
        return itemData.indexOf(textData) > -1;


      })
      console.log('Check2');
      setSearchValue(newData);
    } else {
      console.log('Check3');
      setSearchValue(appContactsOnWhatsApp);
    }
    console.log('Check4');
  }

  useEffect(() => {
    setSearchValue(appContactsOnWhatsApp);

  }, [appContactsOnWhatsApp])

  const sendWhatsAppLinkAtSms = (phNo) => {

    if (phNo) {

      SMS.send(
        {
          body: 'https://play.google.com/store/apps/details?id=com.whatsapp',
          recipients: [phNo],
          successTypes: ['sent', 'queued'],
          allowAndroidSendWithoutReadPermission: true,
        },
        (completed, canceled, error) => {
          if (completed) {
            ToastAndroid.showWithGravity(
              'Sent invite succesfully.',
              ToastAndroid.SHORT,
              ToastAndroid.CENTER,
            );
          } else if (canceled) {
            ToastAndroid.showWithGravity(
              'Cancelled: sending invite',
              ToastAndroid.SHORT,
              ToastAndroid.CENTER,
            );
          } else if (error) {
            console.error('Error sending mass text:', error);
            ToastAndroid.showWithGravity(
              'Error: sending invite',
              ToastAndroid.SHORT,
              ToastAndroid.CENTER,
            );
          }
        },
      );
    } else {
      console.log('No contacts selected for mass text.');
    }
  };


  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
          <TouchableOpacity style={{ marginRight: '2%' }} onPress={() => navigation.goBack()}>
            <IconIi name="arrow-back" size={28} color={'#fff'} />
          </TouchableOpacity>
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.headingTextStyle}>Select contact</Text>
            <Text style={{
              fontSize: 12,
              marginBottom: 15,
              color: '#fff',
              marginLeft: '2%',
            }}>{contacts.length} contacts</Text>
          </View>
        </View>

        <View style={{}}>

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity style={{ marginRight: 21 }} onPress={() => {
              setSearchModalVisible(true);
            }}>
              <IconFA name="search" size={20} color={'#fff'} />
            </TouchableOpacity>

            <TouchableOpacity style={{ marginRight: '2%' }} onPress={toggleDropdown}>
              <IconSLI name="options-vertical" size={20} color={'#fff'} />
            </TouchableOpacity>
          </View>


          <Dropdown
            options={options}
            setDropDownVisible={setDropDownVisible}
            dropDownVisible={dropDownVisible}
          />
        </View>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: '#fff' }} showsVerticalScrollIndicator={false}>

        <View style={{ marginTop: 18 }} />

        <ContactListNewItem name={'New group'} icon={"group"} type={'material'} size={25} />
        <ContactListNewItem name={'New contact'} icon={"add-user"} type={'entypo'} size={20} />
        <ContactListNewItem name={'New community'} icon={"account-group"} type={'material-community'} size={25} />
        <Text style={{
          fontSize: 18,
          // textAlign: 'center',
          fontWeight: '500',
          marginBottom: 18,
          color: '#7A7E81',
          marginLeft: 18,
        }}>Contacts on WhatsApp</Text>
        {/* <ContactListNewItem name={'New contact'} icon={"addUser"} />
      <ContactListNewItem name={'New community'} icon={"account-group"} /> */}

        <FlatList
          scrollEnabled={false}
          data={appContactsOnWhatsApp}
          renderItem={renderItemOnWhatsApp}
          keyExtractor={keyExtractor}
          style={styles.list}
        />


        <Text style={{
          fontSize: 18,
          // textAlign: 'center',
          fontWeight: '500',
          marginTop: 18,
          marginBottom: 10,
          color: '#7A7E81',
          marginLeft: 18,
        }}>Invite to WhatsApp</Text>

        <FlatList
          scrollEnabled={false}
          data={appContactsNotOnWhatsApp}
          renderItem={renderItemNotOnWhatsApp}
          keyExtractor={keyExtractor}
          style={styles.list}
        />

      </ScrollView>

      <Modal
        animationType="fade"
        transparent={true}
        visible={searchModalVisible}
        onRequestClose={() => {
          Alert.alert('Modal has been closed.');
          setSearchModalVisible(!searchModalVisible);
        }}>
        <View style={{ flex: 1, }}>

          <View style={{ width: '100%', height: searchTxt.length > 0 ? '100%' : 66, backgroundColor: '#fff' }}>

            <View style={{
              flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, backgroundColor: '#F3F3F3', borderRadius: 30,
              height: 40,
              width: '90%',
              marginTop: 15,
              marginLeft: 20
            }}>

              <TouchableOpacity onPress={() => { setSearchModalVisible(false) }}>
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
                <Icon style={{}} size={20} name='search1' color="black" type='antdesign' />
              </TouchableOpacity>

            </View>
            {console.log('searchTxt: ', searchTxt)}
            {console.log('searchValue: ', searchValue)}
            {
              searchTxt.length > 0 ?
                <View style={{ flex: 1, paddingHorizontal: 25, paddingTop: 12 }}>
                  <FlatList data={searchValue} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {
                    // Extracting relevant properties from chat
                    const { displayName, photoURL } = item;

                    // Constructing a new object with updated properties
                    const updatedChat = {
                      participantName: displayName,
                      participantImage: photoURL,

                    };

                    return (

                      <ChatCard navigation={navigation} chat={updatedChat} isShowTime={false} />
                    )
                  }} />
                </View>
                :
                null
            }


          </View>

        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  contactItem: {
    padding: 18,
    paddingHorizontal: 15,
    // borderBottomWidth: 1,
    // borderBottomColor: '#ccc',
    color: 'black',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
  },
  headingTextStyle: {
    fontSize: 14,
    // textAlign: 'center',
    // fontWeight: '500',
    marginTop: 15,
    color: '#fff',
    marginLeft: '2%',
  },
  container: {
    paddingHorizontal: '2%',
    paddingVertical: 10,
    flexDirection: 'row',
  },
  touchableMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 0.25,
    borderColor: '#a3a3a3',
  },
  messageContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: 10,
  },
  messageContent: {
    flex: 1,
  },
  participantName: {
    color: 'black',
    fontSize: 18,
    fontWeight: '500',
  },
  messageText: {
    color: 'black',
    fontSize: 16,
  },
  timeText: {
    color: 'black',
    fontSize: 12,
    paddingTop: 4,
  },
});

export default ContactsList;
