'use strict';

jest.mock('../../src/repositories/user.repository');

const userRepository = require('../../src/repositories/user.repository');
const password = require('../../src/security/password');
const { login } = require('../../src/services/auth.service');

test('wrong passwords and unknown school IDs receive the same authentication error', async () => {
  userRepository.findForLogin
    .mockResolvedValueOnce({
      password_hash: await password.hash('CorrectPassword9'),
    })
    .mockResolvedValueOnce(null);

  const wrongPassword = await login({ school_id: 'known', password: 'WrongPassword9' }).catch((error) => error);
  const unknownSchool = await login({ school_id: 'unknown', password: 'WrongPassword9' }).catch((error) => error);

  expect(wrongPassword).toMatchObject({
    status: 401,
    code: 'INVALID_CREDENTIALS',
    message: 'The school ID or password is incorrect.',
  });
  expect(unknownSchool).toMatchObject({
    status: 401,
    code: wrongPassword.code,
    message: wrongPassword.message,
  });
  expect(userRepository.findForLogin).toHaveBeenNthCalledWith(1, 'known');
  expect(userRepository.findForLogin).toHaveBeenNthCalledWith(2, 'unknown');
});
