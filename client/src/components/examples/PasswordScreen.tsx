import PasswordScreen from '../PasswordScreen'

export default function PasswordScreenExample() {
  return (
    <PasswordScreen 
      onAuthenticated={() => console.log('Authentication successful')} 
    />
  );
}