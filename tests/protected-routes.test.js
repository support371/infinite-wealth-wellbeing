import { describe, expect, it } from 'vitest';
import { resolveProtectedRoute } from '../src/auth/ProtectedRoute.jsx';

const ready = { loading:false, configured:true, user:{id:'user-1'}, profile:{onboarding_completed:true}, activeMembership:{id:'member-1'}, role:'member' };

describe('protected application routes', () => {
  it('requires a verified session', () => {
    expect(resolveProtectedRoute({...ready,user:null},undefined,true)).toBe('sign-in');
  });
  it('requires completed organization onboarding', () => {
    expect(resolveProtectedRoute({...ready,activeMembership:null},undefined,true)).toBe('onboarding');
  });
  it('enforces optional role gates', () => {
    expect(resolveProtectedRoute(ready,['owner','admin'],true)).toBe('denied');
    expect(resolveProtectedRoute({...ready,role:'owner'},['owner','admin'],true)).toBe('allow');
  });
  it('fails closed when the dedicated data service is absent', () => {
    expect(resolveProtectedRoute({...ready,configured:false},undefined,true)).toBe('setup');
  });

  it('restricts workspace access until the activation balance clears', () => {
    expect(resolveProtectedRoute(ready,undefined,false)).toBe('restricted');
  });

  it('keeps organization ownership separate from platform authority', () => {
    expect(resolveProtectedRoute({...ready,platformStaff:null},undefined,true)).toBe('allow');
    expect(resolveProtectedRoute({...ready,role:'owner',platformStaff:null},['platform_owner'],true)).toBe('denied');
  });
});
