import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuthStore } from '../store/authStore';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import TripsScreen from '../screens/trips/TripsScreen';
import TripDetailScreen from '../screens/trips/TripDetailScreen';
import ExpensesScreen from '../screens/expenses/ExpensesScreen';
import AddExpenseScreen from '../screens/expenses/AddExpenseScreen';
import SettlementScreen from '../screens/settlement/SettlementScreen';

/**
 * Function 7.3: Nested Navigation — Stack inside BottomTab.
 * State is passed between screens via route.params. (Function 7.3)
 *
 * Navigation structure:
 *  AuthStack → Login | Register
 *  MainTabs  → TripsTab (Stack: Trips → TripDetail → Expenses → AddExpense)
 *            → SettlementTab (Stack: Settlement)
 */

const AuthStackNav = createNativeStackNavigator();
const TripsStackNav = createNativeStackNavigator();
const SettlementStackNav = createNativeStackNavigator();
const RootStackNav = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: '#0f172a' },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '600' },
  contentStyle: { backgroundColor: '#0f172a' },
};

// ── Auth Stack ──
const AuthStack = () => (
  <AuthStackNav.Navigator screenOptions={{ ...screenOptions, headerShown: false }}>
    <AuthStackNav.Screen name="Login" component={LoginScreen} />
    <AuthStackNav.Screen name="Register" component={RegisterScreen} />
  </AuthStackNav.Navigator>
);

// ── Trips Stack (nested in BottomTab) ──
const TripsStack = () => (
  <TripsStackNav.Navigator screenOptions={screenOptions}>
    <TripsStackNav.Screen name="Trips" component={TripsScreen} options={{ title: 'My Trips' }} />
    <TripsStackNav.Screen name="TripDetail" component={TripDetailScreen} options={({ route }) => ({ title: route.params?.tripName || 'Trip' })} />
    <TripsStackNav.Screen name="Expenses" component={ExpensesScreen} options={{ title: 'Expenses' }} />
    <TripsStackNav.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add Expense' }} />
  </TripsStackNav.Navigator>
);

// ── Settlement Stack ──
const SettlementStack = () => (
  <SettlementStackNav.Navigator screenOptions={screenOptions}>
    <SettlementStackNav.Screen name="Settlement" component={SettlementScreen} options={{ title: 'Settlement' }} />
  </SettlementStackNav.Navigator>
);

// ── Main Bottom Tabs ──
const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#1e293b',
        borderTopColor: 'rgba(255,255,255,0.08)',
        paddingBottom: 8,
        height: 60,
      },
      tabBarActiveTintColor: '#0ea5e9',
      tabBarInactiveTintColor: 'rgba(255,255,255,0.35)',
      tabBarIcon: ({ focused, color, size }) => {
        const icons = { TripsTab: 'airplane', SettlementTab: 'wallet' };
        return <Ionicons name={icons[route.name] + (focused ? '' : '-outline')} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="TripsTab" component={TripsStack} options={{ title: 'Trips' }} />
    <Tab.Screen name="SettlementTab" component={SettlementStack} options={{ title: 'Settlement' }} />
  </Tab.Navigator>
);

// ── Root Navigator ──
const AppNavigator = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <NavigationContainer>
      <RootStackNav.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <RootStackNav.Screen name="Main" component={MainTabs} />
        ) : (
          <RootStackNav.Screen name="Auth" component={AuthStack} />
        )}
      </RootStackNav.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
