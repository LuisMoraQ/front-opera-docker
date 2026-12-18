import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndicadoresEvmComponent } from './indicadores-evm.component';

describe('IndicadoresEvmComponent', () => {
  let component: IndicadoresEvmComponent;
  let fixture: ComponentFixture<IndicadoresEvmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndicadoresEvmComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndicadoresEvmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
