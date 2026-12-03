import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import TripsScreen from './src/screens/TripsScreen';
import AboutScreen from './src/screens/AboutScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TripsNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerTintColor: colors.text }}>
            <Stack.Screen name="Trips" component={TripsScreen} options={{ title: 'My Trips' }} />
            <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About Travel Diary' }} />
        </Stack.Navigator>
    );
}

export default function App() {
    return (
        <SafeAreaProvider>
            <NavigationContainer>
                <StatusBar style="dark" />
                <Tab.Navigator screenOptions={{
                    tabBarActiveTintColor: colors.primary,
                    tabBarInactiveTintColor: colors.muted,
                    tabBarShowIcon: false,
                    tabBarLabelStyle: { fontSize: 14 },
                    headerTintColor: colors.text,
                    sceneStyle: { backgroundColor: colors.background },
                }}>
                    <Tab.Screen name="My Trips" component={TripsNavigator} options={{ headerShown: false }} />
                    <Tab.Screen name="Profile" component={ProfileScreen} />
                </Tab.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    );
}
