import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

import { FormularioService } from './formulario.service';

describe('FormularioService', () => {
  let service: FormularioService;
  let mockStore: jasmine.SpyObj<Store>;

  beforeEach(() => {
    const storeSpy = jasmine.createSpyObj('Store', ['select', 'dispatch']);

    TestBed.configureTestingModule({
      providers: [
        FormularioService,
        { provide: Store, useValue: storeSpy }
      ]
    });
    service = TestBed.inject(FormularioService);
    mockStore = TestBed.inject(Store) as jasmine.SpyObj<Store>;

    // Mock localStorage
    spyOn(localStorage, 'getItem').and.returnValue('{}');
    spyOn(localStorage, 'setItem');
    spyOn(localStorage, 'removeItem');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have initFormStatePersistence method', () => {
    expect(typeof service.initFormStatePersistence).toBe('function');
  });

  it('should have clearFormState method', () => {
    expect(typeof service.clearFormState).toBe('function');
  });

  it('should call store methods when initializing persistence', () => {
    mockStore.select.and.returnValue(of({}));

    service.initFormStatePersistence();

    expect(mockStore.select).toHaveBeenCalled();
  });

  it('should call localStorage methods when clearing state', () => {
    service.clearFormState();

    expect(mockStore.dispatch).toHaveBeenCalled();
    expect(localStorage.removeItem).toHaveBeenCalledWith('multiStepFormState');
  });

  it('should handle localStorage errors gracefully', () => {
    (localStorage.getItem as jasmine.Spy).and.throwError('Storage error');
    mockStore.select.and.returnValue(of({}));

    expect(() => service.initFormStatePersistence()).not.toThrow();
  });
});
