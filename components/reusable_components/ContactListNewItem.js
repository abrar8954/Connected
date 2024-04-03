import { View, Text } from 'react-native'
import React from 'react'
// import Icon from 'react-native-vector-icons/SimpleLineIcons';
import { Icon } from '@rneui/themed';

const ContactListNewItem = ({ name, icon, type, size }) => {
    return (
        <View style={{ height: 55, marginBottom: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 19 }}>

                <View style={{ width: 45, height: 45, borderRadius: 45 / 2, backgroundColor: '#00A984', justifyContent: 'center', alignItems: 'center' }}>
                    {/* <Icon name={icon} size={20} color={'#fff'} /> */}
                    <Icon
                        name={icon}
                        type={type}
                        color='#fff'
                        size={size}
                    />
                </View>
                <Text style={{
                    fontSize: 18,
                    // textAlign: 'center',
                    fontWeight: '300',
                    // marginTop: 2,
                    color: '#000',
                    marginLeft: 18,
                }}>{name}</Text>

            </View>

        </View>
    )
}

export default ContactListNewItem