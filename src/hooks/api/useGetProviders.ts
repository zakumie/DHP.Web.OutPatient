import { useState, useEffect } from 'react';
import ProviderService, { ProviderResponse, GetProvidersFilter } from '../../services/ProviderService';
import { useSelector } from 'react-redux';
import { SelectOption } from '../../components/form/SelectControl';
import { sortSelectOption } from '../../helpers/GlobalHelper';
import { userSelector } from 'selectors/rootSelectors';
import { RoleBillableType } from 'constants/enums';
import { useService } from 'contexts/ServicesContext';

export const useGetProviders = (selectedFacilities: string[], roleBillableTypeIds?: RoleBillableType[]) => {

    const [providers, setProviders] = useState<ProviderResponse[]>([]);
    const [providerOptions, setProviderOptions] = useState<SelectOption[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const currentUser = useSelector(userSelector);
    const providerService = useService(ProviderService);

    useEffect(() => {
        const loadProviders = async () => {
            try {
                setLoading(true);
                const providersFilter: GetProvidersFilter = {
                    userId: currentUser.userid,
                    facilityIds: selectedFacilities,
                    roleBillableTypeIds: roleBillableTypeIds
                };
                const providersData = await providerService.GetProviders(providersFilter);
                setProviders(providersData);
                const options: SelectOption[] = providersData.map((provider): SelectOption => ({
                    value: provider.userid,
                    label: `${provider.lastname}, ${provider.firstname}`
                }));
                // Sort by name, prioritizing current user
                options.sort(sortSelectOption(`${currentUser.lastname}, ${currentUser.firstname}`));
                setProviderOptions(options);
            } catch (error) {
                console.error("Failed to load providers:", error);
            } finally {
                setLoading(false);
            }
        };
        if (currentUser && selectedFacilities.length > 0) {
            loadProviders();
        }
    }, [selectedFacilities, roleBillableTypeIds, currentUser, providerService]);

    return { providers, providerOptions, loading };

};