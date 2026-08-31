/**
 * API functions for the project connection.
 *
 * A "project" is the deployment target a form is published to. It is stored on
 * the form itself (`connectivity_options`) and served by form-builder-service —
 * there is no external CMS involved. Environments are declared as part of the
 * connection rather than discovered from a third party.
 */

const API_URL = import.meta.env.VITE_API_URL;

const serviceHeaders = (): Record<string, string> => ({
  'Content-Type': 'application/json',
  organization_uid: import.meta.env.VITE_ORGANIZATION_UID,
  user_id: import.meta.env.VITE_USER_ID,
});

/** A deploy target a form can be published to. */
export interface ProjectEnvironment {
  name: string;
  uid: string;
}

/** Project connection as the UI works with it (camelCase). */
export interface ProjectConnection {
  projectName: string;
  projectKey: string;
  accessToken: string;
  region: string;
  environments: ProjectEnvironment[];
}

/** Shape persisted on the form document by form-builder-service (snake_case). */
export interface ConnectivityOptions {
  project_name: string;
  project_key: string;
  access_token: string;
  region: string;
  environments?: string[];
}

/** Environments offered when a project has not declared its own. */
export const DEFAULT_ENVIRONMENTS: readonly string[] = ['development', 'staging', 'production'];

/** Regions a project can be pinned to. Purely descriptive metadata. */
export const PROJECT_REGIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'us', label: 'US' },
  { value: 'eu', label: 'EU' },
  { value: 'ap', label: 'Asia Pacific' },
];

/** Turn environment names into the `{ name, uid }` records the UI renders. */
export const toEnvironments = (names: readonly string[]): ProjectEnvironment[] =>
  names.map((name) => ({ name, uid: name }));

/** Map a stored `connectivity_options` document onto a `ProjectConnection`. */
export const fromConnectivityOptions = (
  options: Partial<ConnectivityOptions> | null | undefined
): ProjectConnection => {
  const names = options?.environments?.length ? options.environments : DEFAULT_ENVIRONMENTS;
  return {
    projectName: options?.project_name ?? '',
    projectKey: options?.project_key ?? '',
    accessToken: options?.access_token ?? '',
    region: options?.region ?? 'us',
    environments: toEnvironments(names),
  };
};

/** Map a `ProjectConnection` onto the `connectivity_options` document shape. */
export const toConnectivityOptions = (
  connection: Omit<ProjectConnection, 'environments'> & { environments?: readonly string[] }
): ConnectivityOptions => ({
  project_name: connection.projectName,
  project_key: connection.projectKey,
  access_token: connection.accessToken,
  region: connection.region,
  environments: [...(connection.environments ?? DEFAULT_ENVIRONMENTS)],
});

/**
 * Persist a project connection against a form.
 *
 * @param formId - UID of the form to attach the project to.
 * @param connection - Project details plus the environments it exposes.
 * @returns The environments now available for publishing.
 */
export const saveProjectConnection = async (
  formId: string,
  connection: Omit<ProjectConnection, 'environments'> & { environments?: readonly string[] }
): Promise<{ environments: ProjectEnvironment[] }> => {
  const connectivity_options = toConnectivityOptions(connection);

  const response = await fetch(`${API_URL}/forms/${formId}`, {
    method: 'PUT',
    headers: serviceHeaders(),
    body: JSON.stringify({ connectivity_options }),
  });

  if (!response.ok) {
    const message = await response.text().catch(() => '');
    throw new Error(message || 'Failed to save the project connection');
  }

  return { environments: toEnvironments(connectivity_options.environments ?? []) };
};

/**
 * Read the project connection stored on a form.
 *
 * @param formId - UID of the form to read.
 * @returns The stored connection, or `null` when the form has no project yet.
 */
export const getProjectConnection = async (
  formId: string
): Promise<ProjectConnection | null> => {
  const response = await fetch(`${API_URL}/forms/${formId}`, {
    method: 'GET',
    headers: serviceHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to load the project connection');
  }

  const data = await response.json();
  const options: Partial<ConnectivityOptions> | undefined =
    data?.connectivity_options ?? data?.form?.connectivity_options;

  return options ? fromConnectivityOptions(options) : null;
};

/**
 * Re-read the environments a form's project exposes.
 *
 * @param formId - UID of the form to refresh.
 * @returns The environments now available for publishing.
 */
export const refreshEnvironments = async (
  formId: string
): Promise<{ environments: ProjectEnvironment[] }> => {
  const connection = await getProjectConnection(formId);
  return { environments: connection?.environments ?? toEnvironments(DEFAULT_ENVIRONMENTS) };
};
