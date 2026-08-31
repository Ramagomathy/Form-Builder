import { Button, ButtonGroup, FieldLabel, ModalBody, ModalFooter, ModalHeader, Radio, Textarea, TextInput } from '@/components/ui';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import './NewFormEntry.css';
import { useAppDispatch } from '../store/hooks';
import { setFormType } from '../store/formSlice';

const validationSchema = Yup.object().shape({
  type: Yup.string().required('Type is required'),
 title: Yup.string().required('Title is required'),
  description: Yup.string(),
});

const typeOptions = [
  { label: 'Single Page', value: 'single' },
  { label: 'Multi Page', value: 'multiple' },
];

interface FormValues {
  type: string;
    title: string;
  description: string;
}

interface NewFormEntryProps {
  closeModal?: (data?: unknown) => void;
  onFormCreate?: (values: FormValues) => void;
}

const NewFormEntry = (props: NewFormEntryProps) => {
  const dispatch = useAppDispatch();

  const handleSubmit = (values: FormValues) => {
    console.log('Form values:', values);
    
    // Call the parent's onFormCreate which handles API and Redux
    if (props.onFormCreate) {
      props.onFormCreate(values);
    }
    if (props.closeModal) {
      props.closeModal();
    }
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const type = e.target.value as 'single' | 'multiple';
    dispatch(setFormType(type));
  };

  return (
    <div className='new-form-entry-container'>
      <ModalHeader
        title='Create New Form'
        closeModal={props.closeModal}
        closeIconTestId='new-form-close'
      />
      
      <Formik 
        initialValues={{
          type: typeOptions[0].value,
          title: '',
          description: '',
        }}
        validationSchema={validationSchema} 
        onSubmit={handleSubmit}
      >
        {({ values, handleChange, handleSubmit, errors, touched }) => (
          <Form onSubmit={handleSubmit}>
            <ModalBody>
              <div className="form-field-group">
                <FieldLabel htmlFor='type' required>Type</FieldLabel>
                <div className="radio-group">
                  {typeOptions.map((option) => (
                    <Radio
                      key={option.value}
                      label={option.label}
                      radioDisplayType='inline-block'
                      name='type'
                      value={option.value}
                      checked={values.type === option.value}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        handleChange(e);
                        handleTypeChange(e);
                      }}
                      version="v2"
                    />
                  ))}
                </div>
              </div>
              
              <div className="form-field-group">
                <FieldLabel htmlFor='title' required>Form Title</FieldLabel>
                <TextInput
                  id='title'
                  name='title'
                  placeholder='Enter form title'
                  value={values.title}
                  onChange={handleChange}
                  version="v2"
                  error={touched.title && errors.title ? errors.title : ''}
                />
              </div>
              
              <div className="form-field-group">
                <FieldLabel htmlFor='description'>Description</FieldLabel>
                <Textarea
                  id='description'
                  name='description'
                  placeholder='Enter form description (optional)'
                  value={values.description}
                  onChange={handleChange}
                  rows={4}
                  version="v2"
                />
              </div>
            </ModalBody>
            
            <ModalFooter>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', width: '100%' }}>
              <ButtonGroup>
                <Button 
                  buttonType='light' 
                  onClick={props.closeModal}
                  version="v2"
                >
                  Cancel
                </Button>
                <Button 
                  buttonType='primary' 
                  type='submit'
                  version="v2"
                disabled={!values.title.trim()}
                >
                  Create
                </Button>
              </ButtonGroup>
              </div>
            </ModalFooter>
          </Form>
        )}
      </Formik>
    </div>
  );
}

export default NewFormEntry;
