import { FlatList, SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState, useEffect, useContext } from 'react';
import Header from '../../components/Header';
import ChatCard from '../../components/ChatCard';
import auth from '@react-native-firebase/auth';
import { firebase } from '@react-native-firebase/database';
import { fetchFriends } from '../../utils/helper';
import SplashScreen from 'react-native-splash-screen'
import MyContext from '../MyContext';

const dummyChat = [
  {
    id: 1,
    participant: {
      name: 'Alice',
      // image: require('../assets/avatar-1.png'),
    },
    messages: [
      {
        id: 1,
        sender: 'Alice',
        message: 'Hey, how are you?',
        time: '10:00 AM',
      },
      {
        id: 2,
        sender: 'You',
        message: "I'm good, thanks!",
        time: '10:05 AM',
      },
      {
        id: 3,
        sender: 'Alice',
        message: 'Did you finish the project?',
        time: '10:10 AM',
      },
      // ... Add more messages
    ],
  },
  {
    id: 2,
    participant: {
      name: 'Bob',
      // image: require('../assets/avatar-2.png'),
    },
    messages: [
      {
        id: 1,
        sender: 'You',
        message: 'Hi Bob!',
        time: '11:00 AM',
      },
      {
        id: 2,
        sender: 'Bob',
        message: 'Hey there!',
        time: '11:05 AM',
      },
      {
        id: 3,
        sender: 'You',
        message: 'How was your weekend?',
        time: '11:10 AM',
      },
      {
        id: 4,
        sender: 'Bob',
        message: 'It was great! I went hiking.',
        time: '11:15 AM',
      },
      // ... Add more messages
    ],
  },
  {
    id: 3,
    participant: {
      name: 'Eve',
      // image: require('../assets/avatar-3.png'),
    },
    messages: [
      {
        id: 1,
        sender: 'Eve',
        message: 'Hello!',
        time: '12:00 PM',
      },
      {
        id: 2,
        sender: 'You',
        message: 'Hi Eve!',
        time: '12:05 PM',
      },
      {
        id: 3,
        sender: 'Eve',
        message: 'How have you been?',
        time: '12:10 PM',
      },
      {
        id: 4,
        sender: 'You',
        message: 'I have been busy with work.',
        time: '12:15 PM',
      },
      // ... Add more messages
    ],
  },

  {
    id: 4,
    participant: {
      name: 'Charlie',
      // image: require('../assets/avatar-4.png'),
    },
    messages: [
      {
        id: 1,
        sender: 'Charlie',
        message: 'Hey, how are you?',
        time: '2:00 PM',
      },
      {
        id: 2,
        sender: 'You',
        message: "I'm doing well, thank you!",
        time: '2:05 PM',
      },
      {
        id: 3,
        sender: 'Charlie',
        message: 'Have you seen the new movie?',
        time: '2:10 PM',
      },
      {
        id: 4,
        sender: 'You',
        message: "Yes, I watched it last weekend. It's great!",
        time: '2:15 PM',
      },
      // ... Add more messages
    ],
  },

  {
    id: 5,
    participant: {
      name: 'David',
      // image: require('../assets/avatar-5.png'),
    },
    messages: [
      {
        id: 1,
        sender: 'You',
        message: 'Hi David!',
        time: '3:00 PM',
      },
      {
        id: 2,
        sender: 'David',
        message: 'Hello there!',
        time: '3:05 PM',
      },
      {
        id: 3,
        sender: 'You',
        message: 'How is your day going?',
        time: '3:10 PM',
      },
      {
        id: 4,
        sender: 'David',
        message: 'It has been busy, but good!',
        time: '3:15 PM',
      },
      // ... Add more messages
    ],
  },
];


const NoChats = () => {
  return (
    <View style={styles.container}>
      <Text
        style={{
          color: 'black',
          fontWeight: '600',
          fontSize: 32,
          textAlign: 'center',
        }}>
        You haven't chat yet
      </Text>
      <TouchableOpacity
        style={{
          backgroundColor: '#1a1a1a',
          paddingVertical: 10,
          paddingHorizontal: 20,
          borderRadius: 50,
          marginTop: 20,
        }}>
        <Text
          style={{
            fontWeight: '500',
            fontSize: 20,
            textAlign: 'center',
            color: '#fff',
          }}>
          Start Chatting
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const Chats = ({ navigation }) => {
  const [msgData, setMsgData] = useState([]);
  const [friends, setFriends] = useState([]);
  // const { friends } = useContext(MyContext);

  useEffect(() => {
    // Use an asynchronous function to fetch and set the data
    const fetchData = async () => {
      try {
        const friends = await fetchFriends()
        setFriends(friends)

        SplashScreen.hide();


        // console.log(friends, '----yes----');
      } catch (error) {
        console.error('Error fetching signed up users:', error);
        SplashScreen.hide();
      }
    };

    fetchData();
  }, []);


  // useEffect(() => {
  //   getMsg();
  // }, [msgData])

  // const getMsg = async () => {

  //   console.log('getMsg');

  //   const snapshot = await firebase
  //     .app()
  //     .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
  //     .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}`)
  //     .orderByChild('date')
  //     .once('value');


  //   const messagesData = [];

  //   snapshot.forEach((childSnapshot) => {
  //     const message = {
  //       id: childSnapshot.key,
  //       // timestamp: convertTimestampToTime(childSnapshot.val().date),
  //       ...childSnapshot.val(),
  //     };
  //     messagesData.push(message);
  //   });
  //   console.log('messagesData: ', messagesData);
  //   setMsgData(messagesData);
  // }

  ///required to delete
  const DATA = [
    {
      title: 'Fruits',
      data: ['Apple', 'Banana', 'Orange'],
    },
    {
      title: 'Vegetables',
      data: ['Carrot', 'Potato', 'Broccoli'],
    },
    {
      title: 'Meat',
      data: ['Chicken', 'Beef', 'Pork'],
    },
  ];

  return (
    <View>
      {friends?.length === 0 ? (
        <NoChats />
      ) : (
        <View>
          <FlatList
            data={friends}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <ChatCard navigation={navigation} chat={item} isShowTime={true} />
            )}
            keyboardShouldPersistTaps={"always"}
          // keyboardDismissMode='interactive'
          />
        </View>
      )}
    </View>

    //   <View style={stylesa.container}>
    //     <SectionList
    //       sections={DATA}
    //       keyExtractor={(item, index) => item + index}
    //       renderItem={({ item }) => (
    //         console.log(item, 'item -------------------------------------'),
    //         <TouchableOpacity onPress={() => { console.log(item, '1item -------------------------------------') }}>

    //           <View style={stylesa.item}>
    //             <Text>{item}</Text>
    //           </View>
    //         </TouchableOpacity>
    //       )}
    //       renderSectionHeader={({ section: { title } }) => (
    //         <View style={stylesa.sectionHeader}>
    //           <Text style={stylesa.sectionHeaderText}>{title}</Text>
    //         </View>
    //       )}
    //     />
    //   </View>

  );
};

export default Chats;

const styles = StyleSheet.create({
  container: {
    marginTop: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const stylesa = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 20,
    marginHorizontal: 16,
  },
  item: {
    backgroundColor: '#f9c2ff',
    padding: 20,
    marginVertical: 8,
  },
  sectionHeader: {
    backgroundColor: '#fff',
    padding: 10,
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
