import React, { useEffect, useState, useRef } from 'react';
import {
    Platform,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Keyboard,
    View,
    Text,
    TouchableOpacity,
} from 'react-native';
import TextInputContainer from '../../components/reusable_components/TextInputContainer';
import CallEnd from '../../assets/icons/video_calling/CallEnd';
import CallAnswer from '../../assets/icons/video_calling/CallAnswer';
import MicOn from '../../assets/icons/video_calling/MicOn';
import MicOff from '../../assets/icons/video_calling/MicOff';
import VideoOn from '../../assets/icons/video_calling/VideoOn';
import VideoOff from '../../assets/icons/video_calling/VideoOff';
import CameraSwitch from '../../assets/icons/video_calling/CameraSwitch';
import IconContainer from '../../components/reusable_components/IconContainer';
import SocketIOClient from 'socket.io-client'; // import socket io
// import WebRTC 
import {
    mediaDevices,
    RTCPeerConnection,
    RTCView,
    RTCIceCandidate,
    RTCSessionDescription,
} from 'react-native-webrtc';
import InCallManager from 'react-native-incall-manager';
import JoinScreen from './JoinScreen';
import OutgoingCallScreen from './OutgoingCallScreen';
import IncomingCallScreen from './IncomingCallScreen';

const WebrtcRoomScreen = ({ localStream, remoteStream, localMicOn, setLocalStream, toggleMic, localWebcamOn, toggleCamera, switchCamera, leave, checkRef }) => {
    // console.log('remoteStream: ', remoteStream);
    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#050A0E",
                paddingHorizontal: 12,
                paddingVertical: 12,
            }}
        >
            {console.log(localStream, '-----localStream ---')}
            {localStream ? (
                <RTCView
                    mirror={true}
                    objectFit={'cover'}
                    streamURL={localStream.toURL()}
                    style={{flex: 1}}
                    zOrder={0}
                />
            ) : null}
            {/* {console.log(remoteStream.toURL(), '-----remoteStream')} */}
            {remoteStream ? (
                <RTCView
                    mirror={true}
                    objectFit={'cover'}
                    streamURL={remoteStream.toURL()}
                    zOrder={0}
                    style={{flex: 1}}
                />
            ) : null}
            <View
                style={{
                    marginVertical: 12,
                    flexDirection: "row",
                    justifyContent: "space-evenly",
                }}
            >
                <IconContainer
                    backgroundColor={"red"}
                    onPress={() => {
                        leave();
                        setLocalStream(null);
                    }}
                    Icon={() => {
                        return <CallEnd height={26} width={26} fill="#FFF" />;
                    }}
                />
                <IconContainer
                    style={{
                        borderWidth: 1.5,
                        borderColor: "#2B3034",
                    }}
                    backgroundColor={!localMicOn ? "#fff" : "transparent"}
                    onPress={() => {
                        toggleMic();
                    }}
                    Icon={() => {
                        return localMicOn ? (
                            <MicOn height={24} width={24} fill="#FFF" />
                        ) : (
                            <MicOff height={28} width={28} fill="#1D2939" />
                        );
                    }}
                />
                <IconContainer
                    style={{
                        borderWidth: 1.5,
                        borderColor: "#2B3034",
                    }}
                    backgroundColor={!localWebcamOn ? "#fff" : "transparent"}
                    onPress={() => {
                        toggleCamera();
                    }}
                    Icon={() => {
                        return localWebcamOn ? (
                            <VideoOn height={24} width={24} fill="#FFF" />
                        ) : (
                            <VideoOff height={36} width={36} fill="#1D2939" />
                        );
                    }}
                />
                <IconContainer
                    style={{
                        borderWidth: 1.5,
                        borderColor: "#2B3034",
                    }}
                    backgroundColor={"transparent"}
                    onPress={() => {
                        switchCamera();
                    }}
                    Icon={() => {
                        return <CameraSwitch height={24} width={24} fill="#FFF" />;
                    }}
                />
            </View>
        </View>
    );
};

export default WebrtcRoomScreen;