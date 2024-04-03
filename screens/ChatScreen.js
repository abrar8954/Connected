import React, { useEffect, useRef, useState, useCallback, useContext } from 'react';
import {
  View,
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback
} from 'react-native';
import ChatHeader from '../components/ChatHeader';
import { Colors } from '../utils/colors';
import auth from '@react-native-firebase/auth';
import { firebase } from '@react-native-firebase/database';
import firestore from '@react-native-firebase/firestore';
import SocketIOClient from 'socket.io-client'; // import socket io
// import WebRTC 
import {
  RTCSessionDescription,
} from 'react-native-webrtc';
import InCallManager from 'react-native-incall-manager';
import OutgoingCallScreen from './video_calling/OutgoingCallScreen';
import { Bubble, Composer, GiftedChat, InputToolbar, MessageText, Send, SystemMessage, Time } from 'react-native-gifted-chat';
import { Icon } from '@rneui/themed';
import MyContext from './MyContext';
<Icon name="triangle-left" size={30} color="#fff" type='entypo' />

const ChatDetailScreen = ({ navigation, route }) => {
  const { participant } = route.params;
  const [inputMessage, setInputMessage] = useState('');
  const [msgData, setMsgData] = useState([]);
  const [keyboardActive, setKeyboardActive] = useState(false);
  const [headerStage, setHeaderStage] = useState(1);
  const [selectedChatId, setSelectedChatId] = useState('');
  const [selectedChatId2, setSelectedChatId2] = useState('');
  const [isUpdateSelectedItem, setUpdateSelectedItem] = useState(true);
  const [selectedChatData, setSelectedChatData] = useState('');
  const [selectedEmojiActive, setSelectedEmojiActive] = useState(false);
  const [chatIds, setChatIds] = useState(new Set());
  const [pushIds, setPushIds] = useState(new Set());
  const [uniqueId] = useState(
    Math.floor(100000 + Math.random() * 900000).toString(),
  );
  const { type, setType, callType, pc, leave, connecting, setGetCaller, collectIceCandidates, setupWebrtc } = useContext(MyContext);
  const textInputRef = useRef(null);
  const emojis = [{ emoji: '👍' }, { emoji: '❤️' }, { emoji: '😂' }, { emoji: '😯' }, { emoji: '😢' }, { emoji: '🙏' }]

  useEffect(() => {

    const cRefAnswer = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber);
    const subscribeAnswer = cRefAnswer.onSnapshot(snapshot => {
      const data = snapshot.data();
      if (pc.current && !pc.current.remoteDescription && data && data.answer) {
        pc.current.setRemoteDescription(new RTCSessionDescription(data.answer));
      }

      if (data && data.answer && data.activeCall) {
        setType('WEBRTC_ROOM')
      }

      if (data && !data.activeCall) {
        leave()
        setType('CHATSC')
      }

    });

    const subscribeDelete = cRefAnswer.collection(participant?.id).onSnapshot(snapshot => {
      snapshot.docChanges().forEach(change => {
        if (change.type == 'removed') {
          // hangup()
        }
      })
    })

    return () => {
      // subscribe()
      subscribeAnswer()
      subscribeDelete()
    }
  }, [])


  async function createCall() {
    connecting.current = true;

    if (callType.current == 'Voice') {
      addNotifiToken('Incoming voice call', 'call');
    } else {
      addNotifiToken('Incoming video call', 'call');
    }


    setGetCaller(auth().currentUser.phoneNumber);

    await setupWebrtc();

    const cRef = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber);
    const cRefParticipant = firestore().collection("videoCalls").doc(participant?.id);

    collectIceCandidates(cRef, cRefParticipant, auth().currentUser.phoneNumber, participant?.id)

    if (pc.current) {
      const offer = await pc.current.createOffer();
      pc.current.setLocalDescription(offer);

      const cWithOffer = {
        offer: {
          type: offer.type,
          sdp: offer.sdp
        },
        activeCall: true,
        callType: callType.current,
        callerId: auth().currentUser.phoneNumber,
        callerImage: auth().currentUser.photoURL,
        callerName: auth().currentUser.displayName
      }

      cRefParticipant.set(cWithOffer);

    }
  }

  useEffect(() => {
    InCallManager.start();
    InCallManager.setKeepScreenOn(true);
    InCallManager.setForceSpeakerphoneOn(true);

    return () => {
      InCallManager.stop();
    };
  }, []);

  const handleSendMessage = (_id, createdAt, text, user) => {

    addNotifiToken(text, 'chat');
    let timestamp = Date.now();
    const pushId = firebase.app().database().ref('/pushId').push().key;

    firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant?.id}/${pushId}`)
      .set({
        _id,
        text,
        createdAt: createdAt.toString(),
        user,
        timestamp: timestamp,
        pushId

      })
      .then(() => console.log('Successfull.'));


    firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${participant?.id}/${participant?.id + auth().currentUser.phoneNumber}/${pushId}`)
      .set({
        _id,
        text,
        createdAt: createdAt.toString(),
        user,
        timestamp: timestamp,
        pushId

      })
      .then(() => {

        console.log('Succesfull.')
        setInputMessage('');

      });


    firestore().collection("friends")
      .doc(auth().currentUser.phoneNumber)
      .collection("friends")
      .where('authId', '==', participant?.id)
      .get()
      .then((snapshot) => {

        if (snapshot.docs.length !== 0) {
          snapshot.docs.map(doc => {

            const id = doc.data().authId;

            if (!(id == participant.id)) {


              firestore().collection("friends")
                .doc(auth().currentUser.phoneNumber)
                .collection("friends")
                .doc(pushId)
                .set({
                  participantName: participant?.participantName,
                  participantImage: participant?.participantImage,
                  inputMessage,
                  time: timestamp,
                  authId: participant?.id,
                  uid: participant?.uid
                }).then(
                  () => {
                    console.log('Upload products Data Successful!');
                  })
            }

            return
          })
        } else {


          firestore().collection("friends")
            .doc(auth().currentUser.phoneNumber)
            .collection("friends")
            .doc(pushId)
            .set({
              participantName: participant.participantName,
              participantImage: participant.participantImage,
              inputMessage,
              time: timestamp,
              authId: participant.id,
              uid: participant.uid
            }).then(
              () => {
                console.log('Upload products Data Successful!');
              })

        }

      });


    firestore().collection("friends")
      .doc(participant.id)
      .collection("friends")
      .where('authId', '==', auth().currentUser.phoneNumber)
      .get()
      .then((snapshot) => {


        if (snapshot.docs.length !== 0) {
          snapshot.docs.map(doc => {

            const id = doc.data().authId;

            if (!(id == auth().currentUser.phoneNumber)) {

              firestore().collection("friends")
                .doc(participant?.id)
                .collection("friends")
                .doc(pushId)
                .set({
                  participantName: auth().currentUser.displayName,
                  participantImage: auth().currentUser.photoURL,
                  inputMessage,
                  time: timestamp,
                  authId: auth().currentUser.phoneNumber,
                  uid: auth().currentUser.uid
                }).then(
                  () => {
                    console.log('Upload products Data Successful!');

                  })

            }
          })
        } else {
          firestore().collection("friends")
            .doc(participant?.id)
            .collection("friends")
            .doc(pushId)
            .set({
              participantName: auth().currentUser.displayName,
              participantImage: auth().currentUser.photoURL,
              inputMessage,
              time: timestamp,
              authId: auth().currentUser.phoneNumber,
              uid: auth().currentUser.uid
            }).then(
              () => {
                console.log('Upload products Data Successful!');

              })
        }
      });

    // getMsg();

    setInputMessage('');

  };

  // useEffect(() => {

  //   const getMsg = async () => {
  //     console.log('getMsg');

  //     const snapshot = await firebase
  //       .app()
  //       .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
  //       .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}`)

  //     const messagesData = [];

  //     snapshot.forEach((childSnapshot) => {
  //       const message = {
  //         id: childSnapshot.key,
  //         ...childSnapshot.val(),
  //       };

  //       if (message.user._id !== auth().currentUser.phoneNumber) {
  //         // If the user ID doesn't match, update the _id field with the unique ID
  //         message.user._id = getUniqueId();
  //       }

  //       messagesData.push(message);
  //     });

  //     setMsgData(messagesData);
  //   }

  //   getMsg();
  // }, [])

  const convertTimestampToTime = (timestamp) => {
    const date = new Date(parseInt(timestamp));
    const hours = date.getHours();
    const minutes = date.getMinutes();

    // Convert hours to 12-hour format
    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;

    // Add leading zeros to minutes if needed
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

    // Determine if it's AM or PM
    const amPm = hours >= 12 ? 'PM' : 'AM';

    return `${formattedHours}:${formattedMinutes} ${amPm}`;
  };


  // useEffect(() => {
  //   const messagesRef = firebase
  //     .app()
  //     .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
  //     .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}`)
  //     .orderByChild('createdAt'); // Order by createdAt timestamp

  //   const messagesArray = [];

  //   const onChildAdded = (snapshot) => {
  //     const newMessage = snapshot.val();
  //     if (newMessage?.user?._id !== auth().currentUser.phoneNumber) {
  //       newMessage.user._id = getUniqueId();
  //     }
  //     // messagesArray.unshift(newMessage); // Adding messages at the beginning for descending order
  //     console.log(messagesArray, 'messageArray');
  //     setMsgData(messagesArray);
  //   };

  //   const onChildRemoved = (removedSnapshot) => {
  //     const removedKey = removedSnapshot.key;
  //     const removedIndex = messagesArray.findIndex(message => message.pushId === removedKey);
  //     if (removedIndex !== -1) {
  //       messagesArray.splice(removedIndex, 1);
  //     }

  //     setMsgData(messagesArray);
  //     setHeaderStage(1);
  //   };

  //   messagesRef.on('child_added', onChildAdded);
  //   messagesRef.on('child_removed', onChildRemoved);

  //   return () => {
  //     messagesRef.off('child_added', onChildAdded);
  //     messagesRef.off('child_removed', onChildRemoved);
  //   };
  // }, []);


  useEffect(() => {

    const messagesRef = firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}`)
    // .orderByChild('timestamp')
    // .limitToLast(10)
    // Initialize an array to hold the messages
    const messagesArray = [];

    // Attach a child_added event listener
    const onChildAdded = (snapshot) => {
      const newMessage = snapshot.val();
      if (newMessage?.user?._id !== auth().currentUser.phoneNumber) {
        // If the user ID matches, update the _id field with the unique ID
        newMessage.user._id = getUniqueId();
      }
      // messagesArray.push(newMessage);
      messagesArray.unshift(newMessage);
      // Update the state with the new array of messages
      // setMsgData(GiftedChat.append([], messagesArray))
      setMsgData(messagesArray)

    };

    const onChildRemoved = (removedSnapshot) => {
      console.log('onChildRemoved');

      // Get the key of the removed message
      const removedKey = removedSnapshot.key;

      // Find the index of the removed message in messagesArray
      const removedIndex = messagesArray.findIndex(message => message.pushId === removedKey);

      // If the removed message is found, remove it from messagesArray
      if (removedIndex !== -1) {
        messagesArray.splice(removedIndex, 1);
      }

      // Update the state with the updated array of messages
      setMsgData(messagesArray);
      setHeaderStage(1);
    };


    messagesRef.on('child_added', onChildAdded);
    messagesRef.on('child_removed', onChildRemoved);

    // Clean up the listener when the component unmounts
    return () => {
      messagesRef.off('child_added', onChildAdded);
      messagesRef.off('child_removed', onChildRemoved);
    };
  }, []);


  useEffect(() => {

    const getUserChatsData = async () => {
      try {
        const messagesRef = firebase
          .app()
          .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
          .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}`);

        const snapshot = await messagesRef.once('value');
        const messagesArray = [];

        snapshot.forEach((childSnapshot) => {
          const message = {
            id: childSnapshot.key,
            ...childSnapshot.val(),
          };

          if (message.user._id !== auth().currentUser.phoneNumber) {
            message.user._id = getUniqueId();
          }

          messagesArray.unshift(message);
          // messagesArray.push(message);
        });

        setMsgData(GiftedChat.append([], messagesArray));
      } catch (error) {
        console.error('Error fetching messages:', error);
        // Handle error as per your requirement
      }
    }

    getUserChatsData();

  }, [selectedEmojiActive]);


  // useEffect(() => {
  //   console.log('msgData: ', msgData);
  // }, [msgData])


  const onSend = useCallback((messages = []) => {
    setMsgData(previousMessages => GiftedChat.append(previousMessages, messages))
    const { _id, createdAt, text, user, } = messages[0]
    // setKeyboardActive(true);
    setSelectedChatId('')
    handleSendMessage(_id, createdAt, text, user);

  }, []);


  const getUniqueId = () => {
    let uniqueId = Math.floor(100000 + Math.random() * 900000).toString();

    return uniqueId;
  }

  const uploadEmojiToFirebase = (emoji) => {
    console.log(selectedChatData.pushId, 'selectedChat---------------------------------->>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>-----------------------');
    setSelectedEmojiActive(!selectedEmojiActive)

    firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}/${selectedChatData.pushId}`).update({
        emoji: emoji
      }).then(() => {
        console.log("Data Updated successfully");
      })
      .catch((error) => {
        console.error("Error Updating data:", error);
      });

    firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${participant.id}/${participant.id + auth().currentUser.phoneNumber}/${selectedChatData.pushId}`).update({
        emoji: emoji
      }).then(() => {
        console.log("Data Updated successfully");
      })
      .catch((error) => {
        console.error("Error Updating data:", error);
      });
  }


  let renderBubble = (props, msg) => {
    // console.log(props.currentMessage._id, 'jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj')
    const isChatSelected = chatIds.has(props.currentMessage._id);

    return (
      <TouchableWithoutFeedback
        onPress={() => {
          console.log('deleteChatEmoji');
          setSelectedChatId2(props.currentMessage._id);
          setUpdateSelectedItem(!isUpdateSelectedItem)

          if (selectedChatId2 && selectedChatId) {

            addOrRemoveChatIds(props.currentMessage._id,)
            addOrRemovePushIds(props.currentMessage.pushId,)
          } else {

            if (props.currentMessage.emoji) {

              console.log('deleteChatEmoji');
              deleteChatEmoji(props.currentMessage.pushId)
            }
          }

        }}>
        <View style={{ width: '100%', paddingTop: props.currentMessage._id === selectedChatId ? 48 : 0, }}>
          <View style={{ paddingVertical: props.currentMessage.emoji ? 20 : 4, }}>
            <Bubble
              {...props}
              wrapperStyle={{
                left: {
                  backgroundColor: "#fff",
                  // marginTop: props.currentMessage._id === selectedChatId ? 48 : 0,
                },
                right: {
                  backgroundColor: "#E7FFDB",
                  marginRight: 8
                }
              }}
              textStyle={{
                right: {
                  color: "#000",
                },
                left: {
                  color: "#000"
                }
              }}
              onLongPress={(c, msg) => {
                // console.log(msg, 'msg');
                setSelectedChatId(msg._id)
                setSelectedChatData(msg)
                setHeaderStage(2)
              }}

              onPress={(c, msg) => {
                console.log(msg._id, 'msgonpress----------------------------->');
                setSelectedChatId2(msg._id);
                setUpdateSelectedItem(!isUpdateSelectedItem)

                if (selectedChatId2 && selectedChatId) {

                  addOrRemoveChatIds(msg._id)
                  addOrRemovePushIds(msg.pushId)

                } else {

                  if (props.currentMessage.emoji) {

                    console.log('deleteChatEmoji');
                    deleteChatEmoji(props.currentMessage.pushId)
                  }
                }

              }}

            />
            {
              props.currentMessage.emoji ?

                <View style={{
                  width: 28, height: 22, backgroundColor: props.currentMessage.emoji ? '#fff' : '', justifyContent: 'center', alignItems: 'center', borderRadius: 18, position: 'absolute',
                  bottom: 0, right: props.currentMessage.user._id === auth().currentUser.phoneNumber ? 0 : '', overflow: 'hidden'
                }}>
                  <Text style={{ fontSize: 14, color: '#fff' }}>{props.currentMessage.emoji}</Text>
                </View>

                :
                <></>
            }
          </View>
          {
            props.currentMessage.selectedEmojiBar || isChatSelected && selectedChatId2 ?
              <View style={{ position: 'absolute', backgroundColor: '#A6D0DE', width: '100%', height: '100%', opacity: 0.5, bottom: 0 }} />
              : <></>
          }

          {
            props.currentMessage.selectedEmojiBar ?
              <View style={{ backgroundColor: '#fff', height: 55, width: 250, position: 'absolute', bottom: 46, borderRadius: 38, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, right: props.currentMessage.user._id === auth().currentUser.phoneNumber ? 0 : '' }}>


                {
                  emojis.map((item) => (

                    <TouchableOpacity onPress={() => {
                      setHeaderStage(1)
                      setSelectedChatId('')
                      setChatIds(new Set(''));
                      setPushIds(new Set(pushIds));
                      uploadEmojiToFirebase(item.emoji)
                    }}>
                      <Text style={{ fontSize: 24, color: '#fff' }}>{item.emoji}</Text>
                    </TouchableOpacity>
                  ))
                }
              </View>
              :
              <></>
          }


        </View>
      </TouchableWithoutFeedback>

    );
  };

  useEffect(() => {
    console.log(chatIds, 'chatIds');
    console.log(pushIds, 'pushids');
  }, [chatIds, pushIds])

  const handlePress = (_id) => {
    const updatedMsgData = msgData.map(msg => {
      if (msg._id === _id) {
        return {
          ...msg,
          selected: !msg.selected // Toggle the value of selected
        };
      }
      return msg;
    });
    setMsgData(updatedMsgData);
  };

  // let renderBubble = (props) => {
  //   // console.log(props.currentMessage, ':props.currentMessage');

  //   const isChatSelected = chatIds.has(props.currentMessage._id);
  //   return (
  //     <TouchableWithoutFeedback onLongPress={() => {
  //       setSelectedChatId(props.currentMessage._id)
  //       setSelectedChatData(props)
  //       setHeaderStage(2)

  //     }} onPress={() => {

  //       if (selectedChatId) {

  //         addOrRemoveChatIds(props.currentMessage._id,)
  //         addOrRemovePushIds(props.currentMessage.pushId,)
  //       } else {

  //         if (props.currentMessage.emoji) {

  //           console.log('deleteChatEmoji');
  //           deleteChatEmoji(props.currentMessage.pushId)
  //         }
  //       }

  //     }}>
  //       <View style={{ width: '100%', paddingTop: props.currentMessage._id === selectedChatId ? 48 : 0 }}>
  //         <View style={{ paddingVertical: props.currentMessage.emoji ? 20 : 4, }}>
  //           <Bubble
  //             {...props}
  //             wrapperStyle={{
  //               left: {
  //                 backgroundColor: "#fff",
  //                 // marginTop: props.currentMessage._id === selectedChatId ? 48 : 0,
  //               },
  //               right: {
  //                 backgroundColor: "#E7FFDB",
  //               }
  //             }}
  //             textStyle={{
  //               right: {
  //                 color: "#000",
  //               },
  //               left: {
  //                 color: "#000"
  //               }
  //             }}
  //             onLongPress={() => {
  //               setSelectedChatId(props.currentMessage._id)
  //               setSelectedChatData(props)
  //               setHeaderStage(2)
  //             }}
  //           />
  //           {
  //             props.currentMessage.emoji ?

  //               <View style={{
  //                 width: 28, height: 22, backgroundColor: props.currentMessage.emoji ? '#fff' : '', justifyContent: 'center', alignItems: 'center', borderRadius: 18, position: 'absolute',
  //                 bottom: 0, right: props.currentMessage.user._id === auth().currentUser.phoneNumber ? 0 : '', overflow: 'hidden'
  //               }}>
  //                 <Text style={{ fontSize: 14, color: '#fff' }}>{props.currentMessage.emoji}</Text>
  //               </View>

  //               :
  //               <></>
  //           }
  //         </View>
  //         <View style={{ position: 'absolute', backgroundColor: props.currentMessage._id === selectedChatId || isChatSelected && selectedChatId ? '#A6D0DE' : '', width: '100%', height: '100%', opacity: 0.5, bottom: 0 }} />
  //         {
  //           props.currentMessage._id === selectedChatId ?
  //             <View style={{ backgroundColor: '#fff', height: 55, width: 250, position: 'absolute', bottom: 46, borderRadius: 38, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, right: props.currentMessage.user._id === auth().currentUser.phoneNumber ? 0 : '' }}>


  //               {
  //                 emojis.map((item) => (

  //                   <TouchableOpacity onPress={() => {
  //                     setHeaderStage(1)
  //                     setSelectedChatId('')
  //                     uploadEmojiToFirebase(item.emoji)
  //                   }}>
  //                     <Text style={{ fontSize: 24, color: '#fff' }}>{item.emoji}</Text>
  //                   </TouchableOpacity>
  //                 ))
  //               }
  //             </View>
  //             :
  //             <></>
  //         }


  //       </View>

  //     </TouchableWithoutFeedback >
  //   );
  // };

  const deleteChatEmoji = (pushId) => {
    setSelectedEmojiActive(!selectedEmojiActive)

    firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}/${pushId}/emoji`).remove()
      .then(() => {
        console.log(`Data with pushId ${pushId} deleted successfully`);
      })
      .catch((error) => {
        console.error(`Error deleting data with pushId ${pushId}:`, error);
      });

    firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${participant.id}/${participant.id + auth().currentUser.phoneNumber}/${pushId}/emoji`).remove()
      .then(() => {
        console.log(`Data with pushId ${pushId} deleted successfully`);
      })
      .catch((error) => {
        console.error(`Error deleting data with pushId ${pushId}:`, error);
      });

  }


  const addOrRemoveChatIds = (id) => {
    if (chatIds.has(id)) {
      chatIds.delete(id);
    } else {
      chatIds.add(id);
    }
    setChatIds(new Set(chatIds)); // Trigger re-render by creating a new Set
  }

  const addOrRemovePushIds = (id) => {
    if (pushIds.has(id)) {
      pushIds.delete(id);
    } else {
      pushIds.add(id);
    }
    setPushIds(new Set(pushIds)); // Trigger re-render by creating a new Set
  }

  // useEffect(() => {

  //   console.log('-----------------------Start-------------------');

  // }, [selectedChatId]);

  useEffect(() => {
    if (selectedChatData?.pushId) {
      addOrRemovePushIds(selectedChatData?.pushId)
    }
  }, [selectedChatData?.pushId]);


  const renderTime = (props) => {
    return (
      <Time
        {...props}
        timeTextStyle={{
          left: {
            color: 'gray',
          },
          right: {
            color: 'gray',
          },
        }}
      />
    );
  };


  let renderAvatar = (props) => {
    // return (
    //   <View style={{ backgroundColor: 'red', width: 55, height: 55, borderRadius: 55/2 }}>

    //   </View>
    // );

    return null;
  }

  let CustomComposer = (props) => {
    return (
      <Composer {...props} composerHeight={50} placeholder='Message' textInputStyle={{
        backgroundColor: '#fff',
        borderRadius: 25,
        justifyContent: 'center',
        paddingLeft: 12,
        marginRight: 8,
        marginTop: 2
      }}
        textInputProps={{
          blurOnSubmit: true, // <---- here
          // onSubmitEditing: () => {
          //   props.onSend();
          // },
          // onEndEditing,
          onPressIn: (() => { setSelectedChatId('') })
        }}
        multiline={true}
      // textInputAutoFocus={keyboardActive}

      >
      </Composer>
    )
  }
  let CustomInputToolbar = (props) => {
    return (
      <InputToolbar
        {...props}
        containerStyle={{
          backgroundColor: "#F3EAE3",
          borderColor: "#F3EAE3",
          paddingHorizontal: 0,
          height: 65,

        }}

        renderComposer={CustomComposer}
        renderSend={(props) => (
          <Send
            {...props}
            containerStyle={{
              width: 50, height: 50, borderRadius: 50 / 2, backgroundColor: '#00A984', justifyContent: 'center', alignItems: 'center', marginBottom: 2, marginRight: 8

            }}
          >
            <Icon
              name={'send'}
              type={'ionicons'}
              color='#fff'
              size={21}
            />

          </Send>)}
      />
    );
  }

  // useEffect(() => {
  //   const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
  //     setSelectedChatId('')
  //   });


  //   return () => {
  //     showSubscription.remove();

  //   };
  // }, []);

  async function sendNotifi(userDeviceToken, text, type) {

    try {
      const response = await fetch('http://192.168.0.103:3000/send-noti', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: userDeviceToken,
          image: auth().currentUser.photoURL || 'https://firebasestorage.googleapis.com/v0/b/dukanfiba.appspot.com/o/images%2FshopImages%2F-NWDYgcOggK8JILReyRt?alt=media&token=58ede0d3-7b8a-4e51-8228-fd35660bc49e',
          name: auth().currentUser.displayName,
          msg: text, // Assuming newMsg is defined somewhere in your code
          id: auth().currentUser.phoneNumber,
          uid: auth().currentUser.uid,
          type: type
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      // Handle successful response
      console.log('Notification sent successfully:', response.json());
    } catch (error) {
      console.error('Error sending notification:', error.message);
    }
  }

  const addNotifiToken = (text, type) => {
    // console.log('addNotifiToken: ', participant.uid);
    const userDocRef = firestore().collection("allUsers").doc(participant?.uid);
    userDocRef.get()
      .then((snapshot) => {
        // Check if the document exists
        if (snapshot.exists) {
          // Access the "token" field from the document data
          const token = snapshot.data().token;

          // Call your function to send a notification with the token
          sendNotifi(token, text, type);
        } else {
          console.log('Document does not exist');
        }
      })
      .catch((error) => {
        console.error('Error getting document:', error);
      });
  }



  // const renderSystemMessage = useCallback(props => {
  //   return (
  //     <SystemMessage
  //       {...props}
  //       containerStyle={{
  //         marginBottom: 15,
  //       }}
  //       textStyle={{
  //         fontSize: 14,
  //         fontWeight: 'bold'
  //       }}
  //     />
  //   )
  // }, [])

  const renderSystemMessage = (props) => {
    return <SystemMessage wrapperStyle={{
      backgroundColor: 'red',
      height: 55
    }}
      containerStyle={{
        backgroundColor: 'red',
        height: 55
      }}
    />
  };

  const deleteChat = () => {
    pushIds.forEach(pushId => {
      firebase
        .app()
        .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
        .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + participant.id}/${pushId}`).remove()
        .then(() => {
          console.log(`Data with pushId ${pushId} deleted successfully`);
        })
        .catch((error) => {
          console.error(`Error deleting data with pushId ${pushId}:`, error);

        });

      firebase
        .app()
        .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
        .ref(`/usersChats/${participant.id}/${participant.id + auth().currentUser.phoneNumber}/${pushId}`).remove()
        .then(() => {
          console.log(`Data with pushId ${pushId} deleted successfully`);
          setPushIds(new Set(''));
          setChatIds(new Set(''));
        })
        .catch((error) => {
          console.error(`Error deleting data with pushId ${pushId}:`, error);

        });
    });
  }

  useEffect(() => {
    console.log(selectedChatId, 'select');

    const updatedMsgData = msgData.map(msg => {
      if (msg._id === selectedChatId) {
        return { ...msg, selectedEmojiBar: true, };
      } else {
        return { ...msg, selectedEmojiBar: false };
      }
    });

    setMsgData(updatedMsgData);
  }, [selectedChatId])


  useEffect(() => {
    console.log(selectedChatId2, 'select');

    const updatedMsgData = msgData.map(msg => {
      if (msg._id == selectedChatId2) {

        if (msg.check) {

          return { ...msg, check: 'no' };

        } else {

          return { ...msg, check: 'yes' };
        }
      } else {
        return { ...msg, check: 'neutral' };
        // return msg;
      }
    });

    // console.log(updatedMsgData, 'updatedMsgData');

    setMsgData(updatedMsgData);
  }, [selectedChatId2, isUpdateSelectedItem])




  return (
    <View style={styles.container}>
      {
        type == 'CHATSC' ?
          <View style={styles.container}>
            <ChatHeader navigation={navigation} participant={participant} setType={setType} createCall={createCall} callType={callType} headerStage={headerStage} setHeaderStage={setHeaderStage} setSelectedChatId={setSelectedChatId} setChatIds={setChatIds} setPushIds={setPushIds} chatIds={chatIds} onPress={() => deleteChat()} />

            <View style={{ flex: 1, backgroundColor: '#F3EAE3', }}>
              <GiftedChat
                // key={selectedChatId ? getUniqueId() : 1}
                alwaysShowSend={true}
                messages={msgData}
                // showAvatarForEveryMessage={false}
                onSend={
                  messages => onSend(messages)

                }
                user={{
                  _id: auth()?.currentUser?.phoneNumber,
                  name: auth()?.currentUser?.displayName,
                  avatar: auth()?.currentUser?.photoURL
                }}
                // inverted={false}
                renderBubble={renderBubble}
                // renderMessageText={renderMessageText}
                renderTime={renderTime}
                renderInputToolbar={CustomInputToolbar}
                renderAvatar={renderAvatar}
                // listViewProps={{
                //   marginBottom: 35,
                //   showsVerticalScrollIndicator: false,
                //   paddingHorizontal: 0
                // }}
                // onLongPress={(i, msg) => {
                //   console.log('hiujj', msg)
                //   setSelectedChatId(msg._id)
                //   setSelectedChatData(props)
                //   setHeaderStage(2)
                // }}
                // extraData={msgData}
                // keyboardShouldPersistTaps={"always"}
                // onLongPress={() => { setHeaderStage(2) }}
                // renderSystemMessage={renderSystemMessage}
                // showUserAvatar={false}
                messagesContainerStyle={{ paddingBottom: 15, backgroundColor: '', }}
              // renderMessage={}
              />
            </View>
          </View>
          :
          type == 'OUTGOING_CALL' ?

            <OutgoingCallScreen setType={setType} otherUserId={participant.id} />
            : <></>
      }
    </View >

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ece5dd',
  },
  messageList: {
    paddingTop: 20,
    paddingHorizontal: 10,
  },
  sentMessageContainer: {
    alignSelf: 'flex-end',
    backgroundColor: '#dcf8c6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginTop: 6,
    maxWidth: '75%',
  },
  receivedMessageContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f0f0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginTop: 6,
    maxWidth: '75%',
  },
  messageText: {
    fontSize: 16,
    color: 'black',
    opacity: 0.6,
  },
  messageTime: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
    color: '#bab8b8',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  inputField: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 10,
    color: 'black',
  },
  sendButton: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default ChatDetailScreen;
