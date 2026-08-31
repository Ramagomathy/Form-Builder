import { FormBuilderSDK } from '../src/sdk/formBuilder';
import { HttpClient } from '../src/client/httpClient';
import { ValidationError } from '../src/errors/sdk-errors';
import { ErrorMessages } from '../src/constants/error-messages';
import { PublishedFormResponse } from '../src/types';

// Mock HttpClient
jest.mock('../src/client/httpClient');

describe('FormBuilderSDK', () => {
  let sdk: FormBuilderSDK;
  let mockHttpClient: jest.Mocked<HttpClient>;

  const mockProjectKey = 'test-project-key-123';
  const mockFormId = 'test-form-456';
  const mockEnvironment = 'production';
  const mockBaseUrl = 'https://test-api.example.com';

  beforeEach(() => {
    jest.clearAllMocks();
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
      setAuthToken: jest.fn(),
      clearAuthToken: jest.fn(),
    } as any;

    (HttpClient as jest.MockedClass<typeof HttpClient>).mockImplementation(
      () => mockHttpClient
    );
  });

  describe('Constructor', () => {
    test('should create SDK instance without base URL', () => {
      sdk = new FormBuilderSDK();
      expect(sdk).toBeInstanceOf(FormBuilderSDK);
    });

    test('should create SDK instance with custom base URL', () => {
      sdk = new FormBuilderSDK(mockBaseUrl);
      expect(sdk).toBeInstanceOf(FormBuilderSDK);
    });
  });

  describe('getForm', () => {
    beforeEach(() => {
      sdk = new FormBuilderSDK();
    });


    test('should return null on client errors', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('Not found'));

      const result = await sdk.getForm(mockProjectKey, mockFormId, mockEnvironment);

      expect(result).toBeNull();
    });

    test('should throw ValidationError for empty projectKey', async () => {
      await expect(sdk.getForm('', mockFormId, mockEnvironment)).rejects.toThrow(
        ValidationError
      );
      await expect(sdk.getForm('', mockFormId, mockEnvironment)).rejects.toThrow(
        ErrorMessages.PROJECT_KEY_REQUIRED
      );
      await expect(sdk.getForm('   ', mockFormId, mockEnvironment)).rejects.toThrow(
        ValidationError
      );
    });

    test('should throw ValidationError for empty formId', async () => {
      await expect(sdk.getForm(mockProjectKey, '', mockEnvironment)).rejects.toThrow(
        ValidationError
      );
      await expect(sdk.getForm(mockProjectKey, '', mockEnvironment)).rejects.toThrow(
        ErrorMessages.FORM_ID_REQUIRED
      );
      await expect(sdk.getForm(mockProjectKey, '   ', mockEnvironment)).rejects.toThrow(
        ValidationError
      );
    });

    test('should throw ValidationError for empty environment', async () => {
      await expect(sdk.getForm(mockProjectKey, mockFormId, '')).rejects.toThrow(
        ValidationError
      );
      await expect(sdk.getForm(mockProjectKey, mockFormId, '')).rejects.toThrow(
        ErrorMessages.ENVIRONMENT_REQUIRED
      );
      await expect(sdk.getForm(mockProjectKey, mockFormId, '   ')).rejects.toThrow(
        ValidationError
      );
    });
  });

  describe('Complex Scenarios', () => {
    beforeEach(() => {
      sdk = new FormBuilderSDK();
    });

    test('should handle multiple environment calls', async () => {
      const mockProdResponse: PublishedFormResponse = {
        uid: 'publish-uid-prod',
        form: {
          uid: mockFormId,
          title: 'Production Form',
          type: 'test',
        },
        project: {
          project_name: 'Test Project',
          project_key: mockProjectKey,
          access_token: 'token',
          region: 'us-east-1',
        },
        pages: [],
        environment_uid: 'production',
        created_at: '2024-01-15T10:30:00.000Z',
      };

      const mockDevResponse: PublishedFormResponse = {
        uid: 'publish-uid-dev',
        form: {
          uid: mockFormId,
          title: 'Development Form',
          type: 'test',
        },
        project: {
          project_name: 'Test Project',
          project_key: mockProjectKey,
          access_token: 'token',
          region: 'us-east-1',
        },
        pages: [],
        environment_uid: 'development',
        created_at: '2024-01-15T10:30:00.000Z',
      };

      mockHttpClient.get
        .mockResolvedValueOnce(mockProdResponse)
        .mockResolvedValueOnce(mockDevResponse);

      // Get production form
      const prodForm = await sdk.getForm(mockProjectKey, mockFormId, 'production');
      expect(prodForm?.environment_uid).toBe('production');

      // Get development form
      const devForm = await sdk.getForm(mockProjectKey, mockFormId, 'development');
      expect(devForm?.environment_uid).toBe('development');
    });

    test('should handle multiple project keys', async () => {
      const mockResponse1: PublishedFormResponse = {
        uid: 'publish-uid-1',
        form: {
          uid: 'form-1',
          title: 'Form 1',
          type: 'test',
        },
        project: {
          project_name: 'Project 1',
          project_key: 'project-key-1',
          access_token: 'token',
          region: 'us-east-1',
        },
        pages: [],
        environment_uid: mockEnvironment,
        created_at: '2024-01-15T10:30:00.000Z',
      };

      const mockResponse2: PublishedFormResponse = {
        uid: 'publish-uid-2',
        form: {
          uid: 'form-2',
          title: 'Form 2',
          type: 'test',
        },
        project: {
          project_name: 'Project 2',
          project_key: 'project-key-2',
          access_token: 'token',
          region: 'us-east-1',
        },
        pages: [],
        environment_uid: mockEnvironment,
        created_at: '2024-01-15T10:30:00.000Z',
      };

      mockHttpClient.get
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);

      // Get form from first project
      const form1 = await sdk.getForm('project-key-1', 'form-1', mockEnvironment);
      expect(form1?.project.project_key).toBe('project-key-1');

      // Get form from second project
      const form2 = await sdk.getForm('project-key-2', 'form-2', mockEnvironment);
      expect(form2?.project.project_key).toBe('project-key-2');
    });
  });

  describe('Edge Cases', () => {
    test('should handle null response', async () => {
      sdk = new FormBuilderSDK();
      
      mockHttpClient.get.mockResolvedValue(null as any);

      const result = await sdk.getForm(mockProjectKey, mockFormId, mockEnvironment);
      expect(result).toBeNull();
    });

    test('should handle form with complex pages data', async () => {
      sdk = new FormBuilderSDK();
      
      const complexPages = [
        {
          id: 1,
          fields: [
            { type: 'text', label: 'Name' },
            { type: 'email', label: 'Email' },
          ],
        },
        {
          id: 2,
          fields: [
            { type: 'textarea', label: 'Message' },
          ],
        },
      ];

      const mockResponse: PublishedFormResponse = {
        uid: 'publish-uid-xxx',
        form: {
          uid: mockFormId,
          title: 'Complex Form',
          type: 'multi-page',
        },
        project: {
          project_name: 'Test Project',
          project_key: mockProjectKey,
          access_token: 'token',
          region: 'us-east-1',
        },
        pages: complexPages,
        environment_uid: mockEnvironment,
        created_at: '2024-01-15T10:30:00.000Z',
      };

      mockHttpClient.get.mockResolvedValue(mockResponse);

      const result = await sdk.getForm(mockProjectKey, mockFormId, mockEnvironment);
      expect(result?.pages).toEqual(complexPages);
    });
  });
});