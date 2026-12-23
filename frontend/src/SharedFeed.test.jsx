import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App.jsx';
import { supabase } from './lib/supabase';

vi.mock('./data/appData.js', async (importOriginal) => ({
  ...(await importOriginal()),
  SHARED_FEED: true,
  API_URL: '',
}));

vi.mock('./lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe() {} } } })),
    },
  },
}));

const author = { id: 'author-1', name: 'Alex Rivera', handle: 'alex' };
const image = 'https://example.com/moment.jpg';
const existing = {
  id: 'older-post',
  author,
  caption: 'An older moment',
  image,
  tags: [],
  location: '',
  likes: 0,
  comments: 0,
  commentList: [],
};
const reply = (data) => ({ ok: true, json: async () => data });

beforeEach(() => {
  localStorage.clear();
  vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null } });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('shows a newly published post even when an older refresh finishes later and updates the profile count', async () => {
  vi.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: { user: { id: author.id }, access_token: 'test' } },
  });
  let finishRefresh;
  const slowRefresh = new Promise((resolve) => { finishRefresh = resolve; });
  let holdFeed = false;
  vi.stubGlobal('fetch', vi.fn(async (url, options) => {
    if (url === '/api/feed') return holdFeed ? slowRefresh : reply([existing]);
    if (url === '/api/profile') return reply(author);
    if (url === '/api/posts' && options?.method === 'POST') {
      const { caption, image: newImage } = JSON.parse(options.body);
      return reply({ ...existing, id: 'new-post', caption, image: newImage });
    }
    throw new Error(`Unexpected API call: ${url}`);
  }));

  render(<App />);
  await screen.findByText('An older moment');
  fireEvent.click(screen.getAllByRole('button', { name: 'Profile', exact: true }).at(-1));
  expect(await screen.findByLabelText('1 post')).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole('button', { name: 'Home', exact: true }).at(-1));
  holdFeed = true;
  fireEvent.click(screen.getByRole('button', { name: 'Refresh feed' }));
  fireEvent.click(screen.getByRole('button', { name: 'Following', exact: true }));

  fireEvent.click(screen.getAllByRole('button', { name: 'Create post', exact: true }).at(-1));
  const composer = screen.getByRole('dialog', { name: 'Create post', exact: true });
  expect(within(composer).getByLabelText('Photo or Video URL')).toHaveValue('');
  fireEvent.change(within(composer).getByPlaceholderText(/tell your story/i), {
    target: { value: 'My newly published photo' },
  });
  fireEvent.change(within(composer).getByLabelText('Photo or Video URL'), { target: { value: image } });
  fireEvent.click(within(composer).getByRole('button', { name: 'Share Post' }));
  await screen.findByText('My newly published photo');
  await act(async () => finishRefresh(reply([existing])));
  expect(screen.getByRole('button', { name: 'Latest', pressed: true })).toBeInTheDocument();
  expect(screen.getByText('My newly published photo')).toBeInTheDocument();

  fireEvent.click(screen.getAllByRole('button', { name: 'Profile', exact: true }).at(-1));
  expect(screen.getByLabelText('2 posts')).toBeInTheDocument();
});

it('remembers guest bookmarks on the device after the app reloads', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => reply([existing])));
  const { unmount } = render(<App />);
  await screen.findByText('An older moment');
  fireEvent.click(screen.getByRole('button', { name: 'Save post' }));
  expect(screen.getByRole('button', { name: 'Remove from saved posts', pressed: true })).toBeInTheDocument();
  unmount();

  render(<App />);
  expect(await screen.findByRole('button', { name: 'Remove from saved posts', pressed: true })).toBeInTheDocument();
});
