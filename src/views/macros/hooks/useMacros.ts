import { useState, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux'
import UserService, { IMacroFilter, IMacro, IMacroShared } from '../../../services/UserService';
import ProviderService from "../../../services/ProviderService";
import { RootState } from '../../../reducers'
import { prioritizeMacrosByLevel, formMacrosLibraryObject } from '../../../helpers/MacrosHelper';
import { initMacroLibrary } from "../../../actions/authActions";

export function useMacros() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();

  const [selfMacros, setSelfMacros] = useState<IMacro[]>([]);
  const [sharedMacros, setSharedMacros] = useState<IMacroShared[]>([]);
  const [productMacros, setProductMacros] = useState<IMacro[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const userService = useMemo(() => new UserService(),[]);

  // ================================================= //
  // FETCH PRODUCT MACROS
  // ================================================= //
  const fetchProductMacros = useCallback(async():Promise<void> => {
    setIsLoading(true);
    const macroProductRequest:IMacroFilter ={
      MacroLevel: "PRODUCT",
      ProductId: "00000000-0000-0000-0000-000000000000"
    }
    const res = await userService.getMacros(macroProductRequest);
    setProductMacros(res);
    setIsLoading(false);
  },[userService]);

  const fetchSelfMacros = useCallback(async():Promise<void> => {
    setIsLoading(true);
    const macroProviderRequest:IMacroFilter = {
      MacroLevel: 'PROVIDER',
      UserId: user.userid
    }
    const res = await userService.getMacros(macroProviderRequest);
    setSelfMacros(res);
    setIsLoading(false);
  },[user.userid, userService]);

  // ================================================= //
  // FETCH SHARED MACROS
  // ================================================= //
  const fetchSharedMacros = useCallback(async():Promise<void> => {
    // services
    const providerService = new ProviderService();
  
    setIsLoading(true);
    const macroSharedRequest:IMacroFilter = {
      Shared: true
    }
    const res = await userService.getMacros(macroSharedRequest);
    // all shared macros
    const sharedMacros = res.map((macro: IMacro):IMacroShared => {
      return {...macro, authorName: `${macro.lastName} ${macro.firstName}`}
    })

    setSharedMacros(sharedMacros);
    setIsLoading(false);
  },[user.organizationpairs, userService]);

  // ================================================= //
  // initialize macros for utilizing in S2T and dotPhrase
  // ================================================= //
  const initMacros = useCallback(async():Promise<void> => {
    const macroProductRequest:IMacroFilter ={
      MacroLevel: "PRODUCT",
      ProductId: "00000000-0000-0000-0000-000000000000"
    }
    const macroProviderRequest:IMacroFilter ={
      MacroLevel: 'PROVIDER',
      UserId: user.userid
    }
    const macroResponses = await Promise.all([
      userService.getMacros(macroProductRequest),
      userService.getMacros(macroProviderRequest)
    ])
    const macros = macroResponses.flat();
    if(macros) {
      const prioritizedMacros:IMacro[] = prioritizeMacrosByLevel(macros);
      const macroLibrary:Record<string, string> = formMacrosLibraryObject(prioritizedMacros);
      dispatch(initMacroLibrary(macroLibrary))
    }; 
  },[userService, user.userid, dispatch])

  return {
    fetchProductMacros,
    fetchSelfMacros,
    fetchSharedMacros,
    initMacros,
    selfMacros,
    sharedMacros,
    productMacros,
    isLoading
  }
}