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
import auth from '@react-native-firebase/auth';
import { Bubble, Composer, GiftedChat, InputToolbar, MessageText, Send, SystemMessage, Time, } from 'react-native-gifted-chat';
import { Icon } from '@rneui/themed';
<Icon name="triangle-left" size={30} color="#fff" type='entypo' />

const TestChatScreen = ({ navigation, route }) => {
    const [msgData, setMsgData] = useState([]);
    const [keyboardActive, setKeyboardActive] = useState(false);
    const [headerStage, setHeaderStage] = useState(1);
    const [selectedChatId, setSelectedChatId] = useState('');
    const [selectedChatData, setSelectedChatData] = useState('');
    const [selectedEmojiActive, setSelectedEmojiActive] = useState(false);
    const [chatIds, setChatIds] = useState(new Set());
    const [pushIds, setPushIds] = useState(new Set());
    const [uniqueId] = useState(
        Math.floor(100000 + Math.random() * 900000).toString(),
    );

    const textInputRef = useRef(null);
    const emojis = [{ emoji: '👍' }, { emoji: '❤️' }, { emoji: '😂' }, { emoji: '😯' }, { emoji: '😢' }, { emoji: '🙏' }]


    const onSend = useCallback((messages = []) => {
        setMsgData(messages)
        // const { _id, createdAt, text, user, } = messages[0]
        // setKeyboardActive(true);
        // handleSendMessage(_id, createdAt, text, user);

    }, []);


    const getUniqueId = () => {
        let uniqueId = Math.floor(100000 + Math.random() * 900000).toString();

        return uniqueId;
    }

    let renderBubble = (props) => {
        // console.log(props.currentMessage, ':props.currentMessage');
        // console.log(props, ':props.currentMessage');
        const isChatSelected = chatIds.has(props.currentMessage._id);
        return (
            <TouchableWithoutFeedback onLongPress={() => {
                setSelectedChatId(props.currentMessage._id)
                setSelectedChatData(props)
                setHeaderStage(2)

            }} onPress={() => {
                if (selectedChatId) {

                    addOrRemoveChatIds(props.currentMessage._id,)
                    addOrRemovePushIds(props.currentMessage.pushId,)
                }
            }}>
                <View style={{ width: '100%', }}>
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
                            onLongPress={() => {
                                setSelectedChatId(props.currentMessage._id)
                                setHeaderStage(2)
                            }}
                        />
                        <View style={{
                            width: 28, height: 22, backgroundColor: props.currentMessage.emoji ? '#fff' : '', justifyContent: 'center', alignItems: 'center', borderRadius: 18, position: 'absolute',
                            bottom: 0, right: props.currentMessage.user._id === auth().currentUser.phoneNumber ? 0 : ''
                        }}>
                            <Text style={{ fontSize: 14, color: '#fff' }}>{props.currentMessage.emoji}</Text>
                        </View>
                    </View>
                    <View style={{ position: 'absolute', backgroundColor: props.currentMessage._id === selectedChatId || isChatSelected && selectedChatId ? '#A6D0DE' : '', width: '100%', height: '100%', opacity: 0.5, bottom: 0 }} />
                    {
                        props.currentMessage._id === selectedChatId ?
                            <View style={{ backgroundColor: '#fff', height: 55, width: 250, position: 'absolute', bottom: 49, borderRadius: 38, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, right: props.currentMessage.user._id === auth().currentUser.phoneNumber ? 0 : '' }}>


                                {
                                    emojis.map((item) => (

                                        <TouchableOpacity onPress={() => {
                                            setHeaderStage(1)
                                            setSelectedChatId('')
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

            </TouchableWithoutFeedback >
        );
    };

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
                marginTop: 12
            }}
                textInputProps={{
                    blurOnSubmit: false, // <---- here
                    // onSubmitEditing: () => {
                    //   props.onSend();
                    // },
                    // onEndEditing,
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
                    height: 75,

                }}
                renderComposer={() => <CustomComposer {...props} />}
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



    const renderSystemMessage = useCallback(props => {
        return (
            <SystemMessage
                {...props}
                containerStyle={{
                    marginBottom: 15,
                    backgroundColor: 'red'
                }}
                textStyle={{
                    fontSize: 14,
                }}
            />
        )
    }, [])


    const renderCustomView = useCallback(props => {
        return <View style={{ backgroundColor: 'red', height: 45, width: 200 }}>

        </View>
    }, [])


    return (
       

            <GiftedChat
                key={getUniqueId()}
                alwaysShowSend={true}
                messages={msgData}
                showAvatarForEveryMessage={false}
                onSend={
                    messages => onSend(messages)

                }
                user={{
                    _id: auth()?.currentUser?.phoneNumber,
                    name: auth()?.currentUser?.displayName,
                    avatar: auth()?.currentUser?.photoURL
                }}
                inverted={false}
                renderBubble={renderBubble}
                // renderMessageText={renderMessageText}
                renderTime={renderTime}
                renderInputToolbar={CustomInputToolbar}
                renderAvatar={renderAvatar}
                listViewProps={{
                    marginBottom: 35,
                    showsVerticalScrollIndicator: false
                }}
                // extraData={msgData}
                keyboardShouldPersistTaps={"always"}
                // onLongPress={() => { setHeaderStage(2) }}
                // renderSystemMessage={renderSystemMessage}
                showUserAvatar={false}
            // renderCustomView={renderCustomView}

            />

        // </View>

    );
};

export default TestChatScreen;
