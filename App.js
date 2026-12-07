import AppButton from './src/components/AppButton';
import { ActivityIndicator, Text, View } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import TripFormScreen from './src/screens/TripFormScreen';
import TripDetailsScreen from './src/screens/TripDetailsScreen';
import TripsScreen from './src/screens/TripsScreen';
import AboutScreen from './src/screens/AboutScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TripsNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerTintColor: colors.text, headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTitleStyle: { fontWeight: '600' } }}>
            <Stack.Screen name="Trips" component={TripsScreen} options={{ title: 'My Trips' }} />
            <Stack.Screen name="AddTrip" component={TripFormScreen} options={{ title: 'Add Trip' }} />
            <Stack.Screen name="EditTrip" component={TripFormScreen} options={{ title: 'Edit Trip' }} />
            <Stack.Screen name="TripDetails" component={TripDetailsScreen} options={{ title: 'Trip Details' }} />
            <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About Travel Diary' }} />
        </Stack.Navigator>
    );
}

function MainNavigator() {
    return (
        <NavigationContainer>
            <Tab.Navigator screenOptions={{
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.muted,
                tabBarIcon: () => null,
                tabBarIconStyle: { display: 'none' },
                tabBarLabelStyle: { fontSize: 14, fontWeight: '600' },
                tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
                headerShadowVisible: false,
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.text,
                sceneStyle: { backgroundColor: colors.background },
            }}>
                <Tab.Screen name="My Trips" component={TripsNavigator} options={{ headerShown: false }} />
                <Tab.Screen name="Profile" component={ProfileScreen} />
            </Tab.Navigator>
        </NavigationContainer>
    );
}

function RootNavigator() {
    const { user, loading, error, restoreSession } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }
    if (error) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
                <Text accessibilityRole="alert">{error}</Text>
                <AppButton title="Try again" onPress={restoreSession} />
            </View>
        );
    }
    if (user) return <MainNavigator />;

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Register" component={RegisterScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default function App() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <StatusBar style="dark" />
                <RootNavigator />
            </AuthProvider>
        </SafeAreaProvider>
    );
}
