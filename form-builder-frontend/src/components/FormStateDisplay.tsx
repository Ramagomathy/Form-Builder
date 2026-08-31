import { useAppSelector } from '../store/hooks';

/**
 * Example component demonstrating how to access Redux form state
 * You can use this pattern in any component to access the form state
 */
const FormStateDisplay = () => {
  // Access the form state from Redux
  const formState = useAppSelector((state) => state.form.currentForm);
  const { isMultiple, type, title, description } = formState;

  return (
    <div style={{ padding: '1rem', border: '1px solid #ccc', margin: '1rem' }}>
      <h3>Current Form State (Redux)</h3>
      <div>
        <strong>Is Multiple:</strong> {isMultiple ? 'Yes' : 'No'}
      </div>
      <div>
        <strong>Type:</strong> {type}
      </div>
      <div>
        <strong>Title:</strong> {title || 'Not set'}
      </div>
      <div>
        <strong>Description:</strong> {description || 'Not set'}
      </div>
    </div>
  );
};

export default FormStateDisplay;

