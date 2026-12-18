import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfiguracionEvmComponent } from './configuracion-evm.component';

describe('ConfiguracionEvmComponent', () => {
  let component: ConfiguracionEvmComponent;
  let fixture: ComponentFixture<ConfiguracionEvmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfiguracionEvmComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfiguracionEvmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
